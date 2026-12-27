/* Shared pond fishing model. Existing rarity keys are retained for old saves. */
const YuzuPondFishing = (() => {
  'use strict';
  function species(name, grade, chance, color, slug) {
    return Object.freeze({
      name, grade, chance, color, healing: 2,
      image: 'assets/items/fish/fish-' + slug + '.webp'
    });
  }
  const fish = Object.freeze({
    common: species('Silver Carp', 'common', 30, '#ded8cb', 'silver-carp'),
    goldfish: species('Goldfish', 'common', 15, '#ded8cb', 'goldfish'),
    loach: species('Striped River Loach', 'common', 10, '#ded8cb', 'striped-river-loach'),
    uncommon: species('River Ayu', 'uncommon', 15, '#b7df8d', 'river-ayu'),
    trout: species('Rainbow Trout', 'uncommon', 10, '#b7df8d', 'rainbow-trout'),
    rare: species('Crimson Koi', 'rare', 9, '#a9d8ff', 'crimson-koi'),
    catfish: species('Moonlight Catfish', 'rare', 4, '#a9d8ff', 'moonlight-catfish'),
    epic: species('Golden Koi', 'epic', 6, '#d9b2ff', 'golden-koi'),
    legendary: species('Sacred Yuzu Koi', 'legendary', 1, '#ffda82', 'sacred-yuzu-koi')
  });
  const ids = Object.keys(fish);
  const known = id => ids.includes(id);
  const safeCount = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;
  function normalize(value = {}) {
    const source = value && typeof value === 'object' ? value : {};
    const counts = Object.fromEntries(ids.map(id => [id, safeCount(source.counts?.[id])]));
    const lastCatch = Array.isArray(source.lastCatch) ? source.lastCatch.filter(known).slice(0, 3) : [];
    const legacy = !Array.isArray(source.discovered);
    const discovered = new Set(legacy
      ? ids.filter(id => counts[id] > 0 || lastCatch.includes(id))
      : source.discovered.filter(known));
    const caughtTotals = Object.fromEntries(ids.map(id => [
      id, legacy ? lastCatch.filter(x => x === id).length : safeCount(source.caughtTotals?.[id])
    ]));
    for (const id of ids) if (caughtTotals[id] > 0) discovered.add(id);
    return {
      lastDate: typeof source.lastDate === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(source.lastDate) ? source.lastDate : '',
      counts, lastCatch, discovered: ids.filter(id => discovered.has(id)), caughtTotals
    };
  }
  function localDay(date = new Date()) {
    const pad = number => String(number).padStart(2, '0');
    return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
  }
  function unlocked(journal) {
    return Array.isArray(journal?.duckStorySeen) && journal.duckStorySeen.includes(5);
  }
  function available(value, date = new Date()) {
    return normalize(value).lastDate < localDay(date);
  }
  function roll(random) {
    let n = random() * 100;
    for (const id of ids) {
      n -= fish[id].chance;
      if (n < 0) return id;
    }
    return 'legendary';
  }
  function catchFish(journal, date = new Date(), random = Math.random) {
    if (!unlocked(journal)) return { ok: false, message: 'Restore the pond first.' };
    const state = normalize(journal.pondFishing);
    if (!available(state, date)) return { ok: false, message: 'Come back tomorrow for another catch.' };
    if (ids.some(id => state.counts[id] > Number.MAX_SAFE_INTEGER - 3)) {
      return { ok: false, message: 'The fish basket is full.' };
    }
    const caught = Array.from({ length: 3 }, () => roll(random));
    for (const id of caught) {
      state.counts[id]++;
      state.caughtTotals[id] = Math.min(Number.MAX_SAFE_INTEGER, state.caughtTotals[id] + 1);
      if (!state.discovered.includes(id)) state.discovered.push(id);
    }
    state.lastDate = localDay(date);
    state.lastCatch = caught;
    return { ok: true, caught, journal: { ...journal, pondFishing: state } };
  }
  function eat(journal, id) {
    if (!known(id)) return { success: false, message: 'Unknown fish.' };
    const state = normalize(journal.pondFishing);
    if (!state.counts[id]) return { success: false, message: 'No fish of this type available.' };
    const hp = Number.isFinite(journal.playerHP) ? Math.max(0, Math.min(100, journal.playerHP)) : 100;
    if (hp >= 100) return { success: false, message: 'Already at full health.' };
    const restored = Math.min(100 - hp, fish[id].healing);
    state.counts[id]--;
    return { success: true, journal: { ...journal, pondFishing: state, playerHP: hp + restored },
      message: 'Recovered ' + restored + ' HP!' };
  }
  return { fish, normalize, localDay, unlocked, available, catchFish, eat };
})();
