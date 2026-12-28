const YuzuFortune = (() => {
  const DURATION = 24 * 60 * 60 * 1000;
  const outcomes = Object.freeze({
    bad: -0.01,
    normal: 0,
    good: 0.01
  });
  function normalize(saved = {}) {
    if (
      !saved ||
      !Object.hasOwn(outcomes, saved.result) ||
      !Number.isSafeInteger(saved.drawnAt) ||
      saved.drawnAt <= 0 ||
      !Number.isSafeInteger(saved.drawnAt + DURATION)
    ) {
      return {
        result: null,
        drawnAt: 0
      };
    }
    return {
      result: saved.result,
      drawnAt: saved.drawnAt,
      cardIndex: Number.isInteger(saved.cardIndex)
        && saved.cardIndex >= 0
        && saved.cardIndex <= 2
        ? saved.cardIndex
        : 1
    };
  }
  function getStatus(saved) {
    const fortune = normalize(saved);
    const endsAt = fortune.drawnAt + DURATION;
    const remainingMs = fortune.result
      ? Math.max(0, endsAt - Date.now())
      : 0;
    const active = remainingMs > 0;
    return {
      ...fortune,
      active,
      canDraw: !active,
      remainingMs,
      modifier: active ? outcomes[fortune.result] : 0
    };
  }
  function adjustChance(chance, saved) {
    if (!Number.isFinite(chance) || chance <= 0) return 0;
    if (chance >= 1) return 1;
    const modifier = getStatus(saved).modifier;
    return Math.max(0, Math.min(1, chance + modifier));
  }
  function slotOdds(saved) {
    const modifier = getStatus(saved).modifier;
    return { win: 1/3 + modifier, draw: 1/3, lose: 1/3 - modifier };
  }
  function draw(saved) {
    const status = getStatus(saved);
    if (!status.canDraw) {
      return {
        success: false,
        message: 'Your current fortune is still active.'
      };
    }
    const cards = Object.keys(outcomes);
    const result = cards[Math.floor(Math.random() * cards.length)];
    return {
      success: true,
      fortune: {
        result,
        drawnAt: Date.now()
      }
    };
  }
  return {
    DURATION,
    outcomes,
    normalize,
    getStatus,
    adjustChance,
    slotOdds,
    draw
  };
})();
