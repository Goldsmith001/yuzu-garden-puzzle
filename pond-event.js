// =============================================
// THE FORGOTTEN POND
// Timed Restoration Event Engine
// =============================================

const YuzuPondEvent = (() => {

  const methods = {

    manual: {
      name: 'Clean by Hand',
      minutes: 60,
      fruit: null
    },

    uncommon: {
      name: 'Energized Cleaning',
      minutes: 20,
      fruit: 'uncommon'
    },

    rare: {
      name: 'Sacred Cleaning',
      minutes: 10,
      fruit: 'rare'
    }

  };

  // ===========================================
  // SAVED EVENT STATE
  // ===========================================

  function normalize(saved = {}) {

    saved = saved || {};

    const method = Object.hasOwn(
      methods, saved.method
    ) ? saved.method : null;

    const startedAt =
      Number.isSafeInteger(saved.startedAt) &&
      saved.startedAt > 0
        ? saved.startedAt
        : 0;

    const valid = method !== null && startedAt > 0;

    return {

      unlocked: saved.unlocked === true || valid,

      method: valid ? method : null,

      startedAt: valid ? startedAt : 0,

      endsAt: valid
        ? startedAt + methods[method].minutes * 60000
        : 0,

      completed: valid && (
        saved.completed === true ||
        Date.now() >=
          startedAt + methods[method].minutes * 60000
      ),

      completionSeen:
        valid && saved.completionSeen === true

    };

  }

  // ===========================================
  // UNLOCK EVENT
  // ===========================================

  function unlock(journal) {

    const state = normalize(journal.pondEvent);

    state.unlocked = true;

    journal.pondEvent = state;

    return state;

  }

  // ===========================================
  // EVENT STATUS
  // ===========================================

  function getStatus(journal) {

    const state = normalize(journal.pondEvent);

    const now = Date.now();

    const remainingMs = state.completed
      ? 0
      : Math.max(0, state.endsAt - now);

    const active =
      state.startedAt > 0 &&
      !state.completed;

    const durationMs = state.method
      ? methods[state.method].minutes * 60000
      : 0;

    const percentage = state.completed
      ? 100
      : active
        ? Math.max(
            0,
            Math.min(
              100,
              (1 - remainingMs / durationMs) * 100
            )
          )
        : 0;

    return {

      ...state,

      active,

      remainingMs,

      percentage,

      available:
        state.unlocked &&
        !active &&
        !state.completed,

      completionPending:
        state.completed &&
        !state.completionSeen,

      uncommonFruits:
        journal.fruits?.uncommon || 0,

      rareFruits:
        journal.fruits?.rare || 0

    };

  }

  // ===========================================
  // START CLEANING
  // ===========================================

  function start(journal, methodName) {

    const state = normalize(journal.pondEvent);

    if (!Object.hasOwn(methods, methodName)) {

      return {
        success: false,
        message: 'Unknown cleaning method.'
      };

    }

    const method = methods[methodName];

    if (!state.unlocked) {

      return {
        success: false,
        message: 'The pond event is still locked.'
      };

    }

    if (state.completed) {

      return {
        success: false,
        message: 'The pond has already been cleaned.'
      };

    }

    if (state.startedAt > 0) {

      return {
        success: false,
        message: 'Koharu is already cleaning the pond.'
      };

    }

    // Check fruit availability before consumption.

    if (method.fruit) {

      const count = journal.fruits?.[method.fruit];

      if (!Number.isSafeInteger(count) || count < 1) {

        return {
          success: false,
          message: 'You do not have the required Yuzu Fruit.'
        };

      }

    }

    const now = Date.now();

    // Consume exactly one fruit.

    if (method.fruit) {

      journal.fruits[method.fruit]--;

    }

    state.method = methodName;

    state.startedAt = now;

    state.endsAt =
      now + method.minutes * 60000;

    state.completed = false;

    state.completionSeen = false;

    journal.pondEvent = state;

    return {

      success: true,

      message: 'Koharu has started cleaning the pond.',

      status: getStatus(journal)

    };

  }

  // ===========================================
  // SETTLE COMPLETED EVENT
  // ===========================================

  function settle(journal) {

    const previous = journal.pondEvent || {};

    const state = normalize(previous);

    const changed =
      state.completed &&
      previous.completed !== true;

    journal.pondEvent = state;

    return changed;

  }

  // ===========================================
  // MARK COMPLETION STORY AS SEEN
  // ===========================================

  function finishCompletion(journal) {

    const state = normalize(journal.pondEvent);

    if (!state.completed || state.completionSeen) {

      return false;

    }

    state.completionSeen = true;

    journal.pondEvent = state;

    return true;

  }

  // ===========================================
  // COUNTDOWN FORMATTER
  // ===========================================

  function formatTime(milliseconds) {

    const totalSeconds = Math.max(
      0,
      Math.ceil(milliseconds / 1000)
    );

    const hours = Math.floor(totalSeconds / 3600);

    const minutes = Math.floor(
      (totalSeconds % 3600) / 60
    );

    const seconds = totalSeconds % 60;

    return [

      hours,
      minutes,
      seconds

    ].map(value =>
      String(value).padStart(2, '0')
    ).join(':');

  }

  // ===========================================
  // PUBLIC API
  // ===========================================

  return {

    methods,

    normalize,

    unlock,

    getStatus,

    start,

    settle,

    finishCompletion,

    formatTime

  };

})();
