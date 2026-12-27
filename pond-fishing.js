/* Shared pond fishing model. Load before game.js and before pond-fishing-ui.js. */
const YuzuPondFishing = (() => {
  'use strict';
  const fish = Object.freeze({
    common: Object.freeze({ name: 'Silver Carp', chance: 55, color: '#ded8cb' }),
    uncommon: Object.freeze({ name: 'River Ayu', chance: 25, color: '#b7df8d' }),
    rare: Object.freeze({ name: 'Crimson Koi', chance: 13, color: '#a9d8ff' }),
    epic: Object.freeze({ name: 'Golden Koi', chance: 6, color: '#d9b2ff' }),
    legendary: Object.freeze({ name: 'Sacred Yuzu Koi', chance: 1, color: '#ffda82' })
  });
  const grades = Object.keys(fish);
  const known = grade => grades.includes(grade);
  function normalize(value = {}) {
    const source = value && typeof value === 'object' ? value : {};
    return {
      lastDate: typeof source.lastDate === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(source.lastDate) ? source.lastDate : '',
      counts: Object.fromEntries(grades.map(grade => {
        const count = source.counts?.[grade];
        return [grade, Number.isSafeInteger(count) && count >= 0 ? count : 0];
      })),
      lastCatch: Array.isArray(source.lastCatch) ?
        source.lastCatch.filter(known).slice(0, 3) : []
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
    for (const grade of grades) {
      n -= fish[grade].chance;
      if (n < 0) return grade;
    }
    return 'legendary';
  }
  function catchFish(journal, date = new Date(), random = Math.random) {
    if (!unlocked(journal)) return { ok: false, message: 'Restore the pond first.' };
    const state = normalize(journal.pondFishing);
    if (!available(state, date)) return { ok: false, message: 'Come back tomorrow for another catch.' };
    if (grades.some(grade => state.counts[grade] > Number.MAX_SAFE_INTEGER - 3)) {
      return { ok: false, message: 'The fish basket is full.' };
    }
    const caught = Array.from({ length: 3 }, () => roll(random));
    for (const grade of caught) state.counts[grade]++;
    state.lastDate = localDay(date);
    state.lastCatch = caught;
    return { ok: true, caught, journal: { ...journal, pondFishing: state } };
  }
  return { fish, normalize, localDay, unlocked, available, catchFish };
})();
