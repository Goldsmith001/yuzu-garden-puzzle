// Real-time Sacred Dungeon exploration

const YuzuExploration = (() => {

  const JOURNAL_KEY = 'yuzuyuGardenJournal';

  const TOTAL_TIME = 30 * 60 * 1000;
  const CHECKPOINT_TIME = 5 * 60 * 1000;
const RABBIT_CHANCE = 0.05;

  function normalize(saved = {}) {
    saved = saved || {};

    const remaining = saved.remainingMs;

    const state = {
      remainingMs:
        Number.isSafeInteger(remaining) && remaining >= 0
          ? Math.min(TOTAL_TIME, remaining)
          : TOTAL_TIME,
startedAt: 0,
endsAt: 0,
activeLight: '',

checkedCheckpoints:
  Number.isSafeInteger(saved.checkedCheckpoints) &&
  saved.checkedCheckpoints >= 0
    ? Math.min(6, saved.checkedCheckpoints)
    : 0,

rabbitPending: saved.rabbitPending === true
    };

    if (
      Number.isSafeInteger(saved.startedAt) &&
      Number.isSafeInteger(saved.endsAt) &&
      saved.startedAt > 0 &&
      saved.endsAt > saved.startedAt &&
      saved.endsAt - saved.startedAt <= state.remainingMs &&
      YuzuItems.lightSources[saved.activeLight]
    ) {
      state.startedAt = saved.startedAt;
      state.endsAt = saved.endsAt;
      state.activeLight = saved.activeLight;
    }

    return state;
  }

  function readJournal() {
    return JSON.parse(
      localStorage.getItem(JOURNAL_KEY)
    ) || {};
  }

  function saveJournal(journal) {
    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(journal)
    );
  }

  // Finish an expired light source
function settle(journal, now) {
  const state = normalize(journal.exploration);

  let changed = false;

  // Finish expired light sources

  if (state.endsAt && now >= state.endsAt) {

    const duration =
      state.endsAt - state.startedAt;

    state.remainingMs = Math.max(
      0,
      state.remainingMs - duration
    );

    state.startedAt = 0;
    state.endsAt = 0;
    state.activeLight = '';

    changed = true;
  }

  // Calculate exploration completed

  const elapsed = state.endsAt > now
    ? Math.max(0, now - state.startedAt)
    : 0;

  const explored = TOTAL_TIME -
    Math.max(0, state.remainingMs - elapsed);

  const checkpoints = Math.floor(
    explored / CHECKPOINT_TIME
  );

  // Roll once per completed checkpoint

  while (state.checkedCheckpoints < checkpoints) {

    state.checkedCheckpoints++;

    if (
      !journal.rabbitRescued &&
      !state.rabbitPending &&
      Math.random() < RABBIT_CHANCE
    ) {
      state.rabbitPending = true;
    }

    changed = true;
  }

  // Prevent another encounter after adoption

  if (journal.rabbitRescued && state.rabbitPending) {
    state.rabbitPending = false;
    changed = true;
  }

  // Save completed exploration and discoveries

  if (changed) {
    journal.exploration = state;
    saveJournal(journal);
  }

  return state;
}

      state.startedAt = 0;
      state.endsAt = 0;
      state.activeLight = '';

      journal.exploration = state;
      saveJournal(journal);
    }

    return state;
  }

  // Calculate current exploration progress

  function getStatus() {
    const journal = readJournal();
    const now = Date.now();

    const state = settle(journal, now);

    const active = state.endsAt > now;

    const elapsed = active
      ? Math.max(0, now - state.startedAt)
      : 0;

    const remaining = Math.max(
      0,
      state.remainingMs - elapsed
    );

    return {
      remainingMs: remaining,
      active,
      activeLight: state.activeLight,

      lightRemainingMs: active
        ? state.endsAt - now
        : 0,

      percentage:
        (1 - remaining / TOTAL_TIME) * 100,

      complete: remaining === 0,

rabbitPending:
  state.rabbitPending &&
  !journal.rabbitRescued
    };
  }

  // Consume a light source and explore

  function start(lightType) {
    const journal = readJournal();
    const now = Date.now();

    const state = settle(journal, now);
    const light = YuzuItems.lightSources[lightType];

    if (!journal.dungeonGateUnlocked) {
      return 'The sacred gate is still locked.';
    }

    if (!light) {
      return 'Unknown light source.';
    }

    if (state.remainingMs === 0) {
      return 'Exploration is already complete.';
    }

    if (state.endsAt > now) {
      return 'Your current light is still burning.';
    }

    const count = journal.lights?.[lightType];

    if (!Number.isSafeInteger(count) || count < 1) {
      return 'You do not have this light source.';
    }

    const duration = Math.min(
      state.remainingMs,
      light.minutes * 60 * 1000
    );

    journal.lights[lightType]--;

    state.startedAt = now;
    state.endsAt = now + duration;
    state.activeLight = lightType;

    journal.exploration = state;

    saveJournal(journal);

    return null;
  }

  return {
    normalize,
    getStatus,
    start
  };

})();
