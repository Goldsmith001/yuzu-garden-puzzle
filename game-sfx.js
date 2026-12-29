/* Shared game sound effects. Read-only observer; no save or combat changes. */
const YuzuGameSFX = (() => {
  'use strict';
  const sounds = {
    slash: { file: 'sword-slash.mp3', volume: .65 },
    rise: { file: 'puzzle-rise.mp3', volume: .55 },
    slam: { file: 'puzzle-slam.mp3', volume: .8 }
  };
  const button = document.getElementById('seToggle');
  const dialog = document.getElementById('gardenOverlay');
  const frame = document.getElementById('gardenFrame');
  const enabled = () => !document.hidden && !!button &&
    !button.textContent.includes('🔇') && button.getAttribute('aria-pressed') !== 'false';
  const base = new URL('./sounds/effects/', document.baseURI);
  const incoming = {};
  const buffers = {};
  const playing = new Map();
  let context;
  let loading = false;

  // Fetch only three very small files. Missing or blocked audio never blocks gameplay.
  for (const [name, sound] of Object.entries(sounds)) {
    incoming[name] = fetch(new URL(sound.file, base))
      .then(response => response.ok ? response.arrayBuffer() : null)
      .catch(() => null);
  }

  function unlock() {
    try {
      if (!enabled()) return;
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!context) context = new AudioContext();
      if (context.state === 'suspended') context.resume().catch(() => {});
      if (loading) return;
      loading = true;
      for (const name of Object.keys(sounds)) {
        incoming[name].then(data => data && context.decodeAudioData(data))
          .then(buffer => { if (buffer) buffers[name] = buffer; })
          .catch(() => {});
      }
    } catch (_) {}
  }

  function play(name) {
    if (!enabled() || context?.state !== 'running' || !buffers[name]) return null;
    try {
      // Prevent a rapid series of attacks from stacking loud effects.
      playing.get(name)?.stop();
      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = buffers[name];
      gain.gain.value = sounds[name].volume;
      source.connect(gain); gain.connect(context.destination);
      let stopped = false;
      const handle = { stop() {
        if (stopped) return;
        stopped = true;
        try { source.stop(); } catch (_) {}
      }};
      source.onended = () => {
        source.disconnect(); gain.disconnect();
        if (playing.get(name) === handle) playing.delete(name);
      };
      source.start();
      playing.set(name, handle);
      return handle;
    } catch (_) { return null; }
  }

  function stopAll() {
    for (const handle of playing.values()) handle.stop();
    playing.clear();
  }

  // The existing sound-toggle is owned by game.js. It changes its visible
  // speaker icon synchronously; observe it after its original click handler.
  button?.addEventListener('click', () => {
    if (!enabled()) stopAll();
    else unlock();
  });
  document.addEventListener('pointerdown', unlock, { capture: true, passive: true });
  document.addEventListener('keydown', unlock, { capture: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAll();
  });

  const count = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;
  const advanced = (before, after) => count(after) === count(before) + 1;
  const durability = journal => Array.isArray(journal.weapons)
    ? journal.weapons.reduce((sum, weapon) => sum + count(weapon?.uses), 0) : 0;

  function wasAttack(url, before, after) {
    const page = url.pathname.split('/').pop();
    const ordinary = { 'battle.html': 1, 'battle2.html': 2, 'battle3.html': 3 };
    if (Object.hasOwn(ordinary, page)) {
      const n = ordinary[page];
      return advanced(before.guardianTurns?.[n], after.guardianTurns?.[n]);
    }
    if (page === 'battle4.html') return advanced(before.rottenOneTurns, after.rottenOneTurns);
    if (page === 'battle5.html') return advanced(before.evilYuzuyuTurns, after.evilYuzuyuTurns);
    if (page === 'finale-battle.html') {
      const n = Number(url.searchParams.get('boss'));
      return Number.isInteger(n) && n >= 6 && n <= 9 &&
        advanced(before.finaleBosses?.[n]?.turns, after.finaleBosses?.[n]?.turns);
    }
    if (page === 'dojo.html') {
      const old = before.guardianTrial, next = after.guardianTrial;
      if (old) {
        if (!next) return durability(after) < durability(before);
        return old.dungeon === next.dungeon && advanced(old.turns, next.turns);
      }
      const hpBefore = before.dojoTraining?.hp;
      const hpAfter = after.dojoTraining?.hp;
      return !next && Number.isSafeInteger(hpBefore) &&
        Number.isSafeInteger(hpAfter) && hpAfter < hpBefore;
    }
    return false;
  }

  // Combat lives inside the existing same-origin garden iframe. A successful
  // strike advances its saved turn, including the final blow. Healing,
  // movement, imports and menu clicks do not play a sword effect.
  window.addEventListener('storage', event => {
    if (!enabled() || !dialog?.open || !frame ||
        event.storageArea !== localStorage || event.key !== 'yuzuyuGardenJournal' ||
        !event.oldValue || !event.newValue) return;
    try {
      const url = new URL(event.url);
      const current = new URL(frame.contentWindow.location.href);
      if (url.origin !== location.origin ||
          new URL('.', url).href !== new URL('.', current).href) return;
      // Final strikes can navigate immediately to a victory scene.
      if (url.pathname !== current.pathname &&
          !/victory\.html$/.test(current.pathname)) return;
      if (wasAttack(url, JSON.parse(event.oldValue), JSON.parse(event.newValue))) play('slash');
    } catch (_) {}
  });

  return { play };
})();
