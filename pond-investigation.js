const YuzuPondInvestigation = (() => {

  const methods = {
    manual: {
      name: 'Careful Investigation',
      minutes: 90,
      fruit: null
    },

    uncommon: {
      name: 'Energized Investigation',
      minutes: 30,
      fruit: 'uncommon'
    },

    rare: {
      name: 'Sacred Investigation',
      minutes: 15,
      fruit: 'rare'
    }
  };

  function normalize(saved = {}) {
    saved = saved || {};

    const method = Object.hasOwn(methods, saved.method)
      ? saved.method
      : null;

    const startedAt =
      Number.isSafeInteger(saved.startedAt) &&
      saved.startedAt > 0
        ? saved.startedAt
        : 0;

    const valid = method !== null && startedAt > 0;

    const endsAt = valid
      ? startedAt + methods[method].minutes * 60000
      : 0;

    const completed = valid && (
      saved.completed === true ||
      Date.now() >= endsAt
    );

    return {
      unlocked: saved.unlocked === true || valid,
      introSeen: saved.introSeen === true || valid,
      method: valid ? method : null,
      startedAt: valid ? startedAt : 0,
      endsAt,
      completed,
      completionSeen:
        completed && saved.completionSeen === true
    };
  }

  function unlock(journal) {
    const state = normalize(journal.pondInvestigation);

    state.unlocked = true;

    journal.pondInvestigation = state;

    return state;
  }

  function finishIntro(journal) {
    const state = normalize(journal.pondInvestigation);

    if (!state.unlocked) return false;

    state.introSeen = true;

    journal.pondInvestigation = state;

    return true;
  }

  function getStatus(journal) {
    const state = normalize(journal.pondInvestigation);

    const remainingMs = state.completed
      ? 0
      : Math.max(0, state.endsAt - Date.now());

    const active =
      state.startedAt > 0 && !state.completed;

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
        state.introSeen &&
        !active &&
        !state.completed,

      completionPending:
        state.completed && !state.completionSeen,

      uncommonFruits: journal.fruits?.uncommon || 0,
      rareFruits: journal.fruits?.rare || 0
    };
  }

  function start(journal, methodName) {
    const state = normalize(journal.pondInvestigation);

    if (!Object.hasOwn(methods, methodName)) {
      return {
        success: false,
        message: 'Unknown investigation method.'
      };
    }

    if (!state.unlocked || !state.introSeen) {
      return {
        success: false,
        message: 'The investigation is still locked.'
      };
    }

    if (state.completed) {
      return {
        success: false,
        message: 'The investigation is already complete.'
      };
    }

    if (state.startedAt > 0) {
      return {
        success: false,
        message: 'Koharu is already investigating.'
      };
    }

    const method = methods[methodName];

    if (method.fruit) {
      const count = journal.fruits?.[method.fruit];

      if (!Number.isSafeInteger(count) || count < 1) {
        return {
          success: false,
          message: 'You do not have the required Yuzu Fruit.'
        };
      }

      journal.fruits[method.fruit]--;
    }

    const now = Date.now();

    state.method = methodName;
    state.startedAt = now;
    state.endsAt = now + method.minutes * 60000;
    state.completed = false;
    state.completionSeen = false;

    journal.pondInvestigation = state;

    return {
      success: true,
      message: 'Koharu has begun her investigation.',
      status: getStatus(journal)
    };
  }

  function settle(journal) {
    const previous = journal.pondInvestigation || {};
    const state = normalize(previous);

    const changed =
      state.completed && previous.completed !== true;

    journal.pondInvestigation = state;

    return changed;
  }

  function finishCompletion(journal) {
    const state = normalize(journal.pondInvestigation);

    if (!state.completed || state.completionSeen) {
      return false;
    }

    state.completionSeen = true;

    journal.pondInvestigation = state;

    return true;
  }

  function formatTime(milliseconds) {
    const totalSeconds = Math.max(
      0,
      Math.ceil(milliseconds / 1000)
    );

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return [hours, minutes, seconds]
      .map(value => String(value).padStart(2, '0'))
      .join(':');
  }

  return {
    methods,
    normalize,
    unlock,
    finishIntro,
    getStatus,
    start,
    settle,
    finishCompletion,
    formatTime
  };

})();
