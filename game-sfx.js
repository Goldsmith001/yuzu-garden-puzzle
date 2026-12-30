/* Shared game sound effects. Read-only observer; no save or combat changes. */
const YuzuGameSFX = (() => {
  'use strict';
  const sounds = {
    slash: { file: 'sword-slash.mp3', volume: .65 },
    rise: { file: 'puzzle-rise.mp3', volume: .55 },
    slam: { file: 'puzzle-slam.mp3', volume: .8 },
    page: { file: 'journal-page.mp3', volume: .60 },
    eat: { file: 'food-bite.mp3', volume: .65 },
    door: { file: 'japanese-door.mp3', volume: .65 },
    gate: { file: 'dungeon-gate.mp3', volume: .75 },
    hammer: { file: 'workshop-hammer.mp3', volume: .75 },
    tree: { file: 'tree-branches.mp3', volume: .65 },
    card: { file: 'fortune-card-flip.mp3', volume: .75 },
    stairs: { file: 'dungeon-stairs.mp3', volume: .75 },
    spin: { file: 'devil-shop-spin.mp3', volume: .65 },
    win: { file: 'devil-shop-win.mp3', volume: .55 },
    draw: { file: 'devil-shop-draw.mp3', volume: .60 },
    lose: { file: 'devil-shop-lose.mp3', volume: .55 },
    water: { file: 'pond-water.mp3', volume: .27 },
    sacrifice: { file: 'devil-sacrifice.mp3', volume: .70 },
    altar: { file: 'fish-king-altar.mp3', volume: .55 },
    net: { file: 'fishing-net.mp3', volume: .70 },
    locked: { file: 'locked-latch.mp3', volume: .65 }
  };
  const button = document.getElementById('seToggle');
  const musicButton = document.getElementById('bgmToggle');
  const musicEnabled = () => !!musicButton && musicButton.textContent.trim() !== '♪' &&
    musicButton.getAttribute('aria-pressed') !== 'false';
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
  let waterSource = null;

  // Fetch the existing effects and the new sounds. Missing or blocked audio never blocks gameplay.
  for (const [name, sound] of Object.entries(sounds)) {
    incoming[name] = fetch(new URL(sound.file, base))
      .then(response => response.ok ? response.arrayBuffer() : null)
      .catch(() => null);
  }

  function unlock() {
    try {
      if (!enabled() && !musicEnabled()) return;
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!context) context = new AudioContext();
      if (context.state === 'suspended') context.resume().then(syncWater).catch(() => {});
      if (loading) { syncWater(); return; }
      loading = true;
      for (const name of Object.keys(sounds)) {
        incoming[name].then(data => data && context.decodeAudioData(data))
          .then(buffer => { if (buffer) { buffers[name] = buffer; if (name === 'water') syncWater(); } })
          .catch(() => {});
      }
    } catch (_) {}
  }

  function play(name) {
    if (typeof YuzuMainMenu !== 'undefined' && YuzuMainMenu.isOpen()) return null;
    if (name === 'water' || !enabled() || context?.state !== 'running' || !buffers[name]) return null;
    // If the older Workshop uses delegated navigation and the newer
    // Workshop also calls play directly, reuse this click's paper sound.
    if (name === 'page' && pageClickHandled && playing.has('page')) {
      return playing.get('page');
    }
    try {
      // Prevent a rapid series of attacks from stacking loud effects.
      playing.get(name)?.stop();
      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = buffers[name];
      gain.gain.value = typeof YuzuMainMenu !== 'undefined' ? YuzuMainMenu.effectsGain(sounds[name].volume) : sounds[name].volume;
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

  // Only the Restored Pond replaces its background music. Keep the
  // ambience separate from the effects toggle and use the music toggle.
  function atPond() {
    return !!dialog?.open && !(typeof YuzuMainMenu !== 'undefined' && YuzuMainMenu.isOpen()) && frameRoute()?.pathname.split('/').pop() === 'pond.html';
  }

  function stopWater() {
    if (!waterSource) return;
    const source = waterSource;
    waterSource = null;
    try { source.stop(); } catch (_) {}
  }

  function syncWater() {
    if (!atPond()) { stopWater(); return; }
    // game.js handles other locations. Suppress its existing music
    // tracks only here, including when its global toggle starts puzzle BGM.
    for (const id of ['bgm', 'shrineBgm', 'rabbitBgm', 'forestBgm',
                      'dojoBgm', 'dungeonBgm', 'bossBgm']) {
      const track = document.getElementById(id);
      try { track?.pause(); } catch (_) {}
    }
    if (document.hidden || !musicEnabled() ||
        context?.state !== 'running' || !buffers.water) {
      stopWater(); return;
    }
    if (waterSource) return;
    try {
      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = buffers.water;
      source.loop = true;
      gain.gain.value = typeof YuzuMainMenu !== 'undefined' ? YuzuMainMenu.musicGain(sounds.water.volume) : sounds.water.volume;
      source.connect(gain); gain.connect(context.destination);
      source.onended = () => {
        source.disconnect(); gain.disconnect();
        if (waterSource === source) waterSource = null;
      };
      source.start();
      waterSource = source;
    } catch (_) {}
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
  musicButton?.addEventListener('click', () => {
    syncWater();
    if (musicEnabled()) unlock();
  });
  document.addEventListener('pointerdown', unlock, { capture: true, passive: true });
  document.addEventListener('keydown', unlock, { capture: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { stopAll(); cancelShopSounds(); }
    syncWater();
  });

  window.addEventListener('yuzuyu-audio-settings', () => {
    if (!enabled() || (typeof YuzuMainMenu !== 'undefined' && YuzuMainMenu.isOpen())) stopAll();
    // Restart water only when its music settings or the menu state change.
    if (waterSource && (!atPond() || !musicEnabled())) stopWater();
    syncWater();
  });

  const count = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;
  const advanced = (before, after) => count(after) === count(before) + 1;
  const durability = journal => Array.isArray(journal.weapons)
    ? journal.weapons.reduce((sum, weapon) => sum + count(weapon?.uses), 0) : 0;

  const journal = document.getElementById('gardenJournal');
  const JOURNAL_KEY = 'yuzuyuGardenJournal';
  let pageClickHandled = false;
  const foodClicks = new WeakMap();
  const fortuneClicks = new WeakMap();
  const fortuneDialog = document.getElementById('fortuneDialog');

  function readJournal() {
    try { return JSON.parse(localStorage.getItem(JOURNAL_KEY) || 'null'); }
    catch (_) { return null; }
  }

  // A food must actually leave inventory and restore health. This excludes
  // gathering, crafting, gifts, failed heals and HP bought with crystals.
  const spentOne = (before, after) => Object.keys(before || {}).some(key =>
    count(before[key]) > 0 && count(after?.[key]) === count(before[key]) - 1
  );
  function ateFood(before, after, allowHoney = false) {
    if (!before || !after) return false;
    const healed = Number.isSafeInteger(before.playerHP) &&
      Number.isSafeInteger(after.playerHP) && after.playerHP > before.playerHP;
    const staminaRestored = typeof YuzuStamina !== "undefined" &&
      Number.isSafeInteger(after.stamina?.updatedAt) &&
      after.stamina.chargeMs > YuzuStamina.normalize(before.stamina,after.stamina.updatedAt).chargeMs;
    return (staminaRestored && spentOne(before.fruits,after.fruits)) || (healed && (
      spentOne(before.fruits, after.fruits) ||
      spentOne(before.cookedMushrooms, after.cookedMushrooms) ||
      spentOne(before.pondFishing?.counts, after.pondFishing?.counts)
    )) || (allowHoney && spentOne(before.honey, after.honey));
  }

  // Capture before the original UI acts. Page-turn sound is immediate;
  // verify successful inventory consumption in the bubble phase below.
  document.addEventListener('click', event => {
    pageClickHandled = false;
    const target = event.target?.closest?.('button');
    if (!target || target.disabled || !enabled()) return;
    if (target.id === 'journalButton' && journal && !journal.open ||
        journal?.open && (
          target.id === 'journalClose' ||
          target.matches('.journal-tab:not(.active)') ||
          target.matches('.workshop-switcher button:not([aria-pressed="true"])') ||
          target.closest('#journalCollectionNav, .fish-encyclopedia-nav')
        )) {
      pageClickHandled = !!play('page');
      // Safety reset if another listener stops propagation.
      setTimeout(() => { pageClickHandled = false; }, 0);
    }
    if (fortuneDialog?.open && target.matches('.fortune-card') &&
        target.closest('#fortuneDialog')) {
      // Snapshot the saved draw before the card's original click handler.
      fortuneClicks.set(event, { drawnAt: count(readJournal()?.fortune?.drawnAt), target });
    }
    if (journal?.open && target.matches('.inventory-action') &&
        target.closest('#journalInventory')) {
      const before = readJournal();
      if (before) foodClicks.set(event, before);
    }
  }, true);

  document.addEventListener('click', event => {
    pageClickHandled = false;
    const before = foodClicks.get(event);
    if (before && ateFood(before, readJournal())) play('eat');
    const chosen = fortuneClicks.get(event);
    if (chosen) {
      const after = readJournal()?.fortune;
      if (count(after?.drawnAt) > chosen.drawnAt &&
          ['bad', 'normal', 'good'].includes(after?.result) &&
          chosen.target.dataset.result === after.result) play('card');
    }
  });

  function frameRoute() {
    try {
      const url = new URL(frame.contentWindow.location.href);
      return new URL('.', url).href === new URL('.', document.baseURI).href
        ? url : null;
    } catch (_) { return null; }
  }

  // Disabled native buttons may suppress all mouse events. Let only the
  // locked cards pass pointer events through to their existing container.
  // Their disabled attributes and game access checks stay untouched.
  const boundLockedAreas = new WeakSet();
  function bindLockedArea(area, selector, cssSelector, active) {
    if (!area || boundLockedAreas.has(area)) return;
    const doc = area.ownerDocument;
    if (!doc?.head) return;
    boundLockedAreas.add(area);
    const style = doc.createElement('style');
    style.textContent = cssSelector + ', ' + cssSelector +
      ' * { pointer-events: none !important; }';
    doc.head.appendChild(style);
    // Some overlay layouts disable hit-testing on the container itself.
    if (doc.defaultView?.getComputedStyle(area).pointerEvents === 'none')
      area.style.pointerEvents = 'auto';

    const normalCursor = area.style.cursor;
    function lockedAt(event) {
      if (!active() || event.target?.closest?.('button:not(:disabled)')) return false;
      const x = event.clientX, y = event.clientY;
      if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
      return [...area.querySelectorAll(selector)].some(card => {
        if (!card.getClientRects().length) return false;
        const r = card.getBoundingClientRect();
        return x >= r.left && x < r.right && y >= r.top && y < r.bottom;
      });
    }
    function restoreCursor() { area.style.cursor = normalCursor; }
    area.addEventListener('pointermove', event => {
      area.style.cursor = lockedAt(event) ? 'not-allowed' : normalCursor;
    }, { passive: true });
    area.addEventListener('pointerleave', restoreCursor);
    area.addEventListener('pointerdown', event => {
      if (lockedAt(event)) unlock();
    }, { passive: true });
    area.addEventListener('click', event => {
      if (event.button !== 0 || event.detail === 0 || !lockedAt(event)) return;
      play('locked');
    }, true);
  }

  bindLockedArea(document.getElementById('gallery'), '.thumb.locked:disabled',
    '#gallery .thumb.locked:disabled', () => !dialog?.open);

  // The real tree lives inside garden.html. Listen on each newly loaded
  // same-origin garden document and confirm the Sacred Depths menu opened.
  const boundGardenDocuments = new WeakSet();
  function bindGardenTree() {
    try {
      if (frameRoute()?.pathname.split('/').pop() !== 'garden.html') return;
      const doc = frame.contentDocument;
      if (doc?.readyState !== 'complete') return;
      const tree = doc?.getElementById('enterDungeon');
      const menu = doc?.getElementById('dungeonSelectDialog');
      if (!tree || !menu || boundGardenDocuments.has(doc)) return;
      boundGardenDocuments.add(doc);
      bindLockedArea(menu.querySelector?.('.dungeon-selection-list'),
        'button.dungeon-selection-card[id^="selectDungeon"]:disabled',
        '#dungeonSelectDialog button.dungeon-selection-card[id^="selectDungeon"]:disabled',
        () => dialog?.open && menu.open);
      const pending = new WeakSet();
      tree.addEventListener('click', event => {
        if (dialog?.open && !menu.open && !tree.disabled) pending.add(event);
      }, true);
      tree.addEventListener('click', event => {
        if (pending.has(event) && dialog?.open && menu.open) play('tree');
      });
    } catch (_) {}
  }

  function dungeonSelection(from, to) {
    if (from.pathname.split('/').pop() !== 'garden.html') return false;
    const page = to.pathname.split('/').pop();
    if (/^dungeon[2-5]?\.html$/.test(page)) return true;
    const n = Number(to.searchParams.get('boss'));
    return page === 'finale-dungeon.html' && Number.isInteger(n) && n >= 6 && n <= 9;
  }

  // The Devil Shop is a second iframe inside the dungeon iframe. Observe
  // the existing actual reel animation, not wager clicks or results.
  // Never edit the wager, balance, odds, or the shop's scripts.
  let detachShop = () => {};
  let cancelShopSounds = () => {};
  function bindDevilShop() {
    detachShop();
    detachShop = () => {};
    cancelShopSounds = () => {};
    try {
      const doc = frame?.contentDocument;
      const shopFrame = doc?.getElementById('devilShopFrame');
      const panel = doc?.getElementById('devilShopPanel');
      if (!shopFrame || !panel || typeof MutationObserver === 'undefined') return;

      let reelObserver, panelObserver, handle, spinning = false, eligible = false;
      let detachPurchase = () => {};
      const visible = () => !document.hidden && dialog?.open && !panel.hidden && !panel.inert &&
        doc.getElementById('toggleDevilShop')?.getAttribute('aria-expanded') !== 'false';
      const stopSpin = () => {
        handle?.stop();
        handle = null;
      };
      const cancel = () => {
        eligible = false;
        stopSpin();
        for (const name of ['win', 'draw', 'lose', 'sacrifice']) playing.get(name)?.stop();
      };
      cancelShopSounds = cancel;
      // New in-game confirmation reports a successful committed sacrifice.
      // Retain the old synchronous click check for older shop pages.
      function attachPurchase(shopDoc) {
        const pending = new WeakMap();
        function snapshot() {
          try {
            const raw = localStorage.getItem('yuzuyuTreeHP');
            const hp = raw === null ? 0 : Number(raw);
            const total = readJournal()?.devilShop?.sacrificedHP ?? 0;
            return Number.isSafeInteger(hp) && hp >= 0 &&
              Number.isSafeInteger(total) && total >= 0 ? { hp, total } : null;
          } catch (_) { return null; }
        }
        const beforeClick = event => {
          const target = event.target?.closest?.('button');
          if (!visible() || !enabled() || !target || target.disabled ||
              !target.closest('#shopOffers .shop-offer:not(.shop-healing)') ||
              !/^Sacrifice\s+\d[\d,]*\s+HP$/i.test(target.textContent.trim())) return;
          const before = snapshot();
          if (before) pending.set(event, before);
        };
        const afterClick = event => {
          const before = pending.get(event);
          if (!before || !visible()) return;
          pending.delete(event);
          const after = snapshot();
          if (after && after.hp < before.hp &&
              after.total - before.total === before.hp - after.hp) play('sacrifice');
        };
        const committed = () => { if (visible() && enabled()) play('sacrifice'); };
        shopDoc.addEventListener('yuzu-sacrifice-complete', committed);
        shopDoc.addEventListener('click', beforeClick, true);
        shopDoc.addEventListener('click', afterClick);
        return () => {
          shopDoc.removeEventListener('yuzu-sacrifice-complete', committed);
          shopDoc.removeEventListener('click', beforeClick, true);
          shopDoc.removeEventListener('click', afterClick);
        };
      }
      function attachReels() {
        detachPurchase();
        detachPurchase = () => {};
        reelObserver?.disconnect();
        reelObserver = null;
        cancel();
        spinning = false;
        try {
          const shopDoc = shopFrame.contentDocument;
          if (shopDoc?.addEventListener) detachPurchase = attachPurchase(shopDoc);
          const reels = shopDoc?.querySelector('#devilWagerPanel .dw-reels');
          if (!reels) return;
          const isSpinning = () => !!reels.querySelector('.dw-reel.spinning');
          spinning = isSpinning(); // loading or reopening never replays old spins
          reelObserver = new MutationObserver(() => {
            const active = isSpinning();
            if (active && !spinning) {
              eligible = visible();
              if (eligible) handle = play('spin');
            }
            if (!visible()) cancel();
            if (!active && spinning) {
              stopSpin();
              // The original shop sets its final outcome in the same
              // callback that removes the last reel's spinning class.
              const outcome = shopDoc?.getElementById?.('devilWagerPanel')?.dataset?.outcome;
              if (eligible && visible() && ['win', 'draw', 'lose'].includes(outcome)) {
                play(outcome);
              }
              eligible = false;
            }
            spinning = active;
          });
          reelObserver.observe(reels, { attributes: true, attributeFilter: ['class'], subtree: true });
        } catch (_) {}
      }
      shopFrame.addEventListener('load', attachReels);
      attachReels();
      panelObserver = new MutationObserver(() => { if (!visible()) cancel(); });
      panelObserver.observe(panel, { attributes: true, attributeFilter: ['inert', 'hidden', 'class', 'style'] });
      const toggle = doc.getElementById('toggleDevilShop');
      if (toggle) panelObserver.observe(toggle, { attributes: true, attributeFilter: ['aria-expanded'] });
      detachShop = () => {
        cancel();
        detachPurchase();
        panelObserver?.disconnect();
        reelObserver?.disconnect();
        shopFrame.removeEventListener('load', attachReels);
      };
    } catch (_) {}
  }
  dialog?.addEventListener('close', () => { cancelShopSounds(); stopWater(); });
  if (dialog && typeof MutationObserver !== 'undefined') {
    new MutationObserver(() => {
      if (!dialog.open) cancelShopSounds();
      syncWater();
    }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  }

  function battleEntrance(from, to) {
    const previousPage = from.pathname.split('/').pop();
    const nextPage = to.pathname.split('/').pop();
    const match = /^(dungeon)([2-5]?)\.html$/.exec(previousPage);
    if (match) return nextPage === 'battle' + match[2] + '.html';
    if (previousPage !== 'finale-dungeon.html' || nextPage !== 'finale-battle.html') return false;
    const boss = Number(from.searchParams.get('boss'));
    return Number.isInteger(boss) && boss >= 6 && boss <= 9 &&
      Number(to.searchParams.get('boss')) === boss;
  }

  // Observe real, completed iframe navigation, never mouse clicks on locked
  // doors. The puzzle-to-garden temple sound remains unchanged.
  let previousRoute = frameRoute();
  bindGardenTree();
  bindDevilShop();
  frame?.addEventListener('load', () => {
    bindGardenTree();
    bindDevilShop();
    syncWater();
    const from = previousRoute, to = frameRoute();
    previousRoute = to;
    if (!dialog?.open || !from || !to ||
        from.pathname + from.search === to.pathname + to.search) return;
    if (battleEntrance(from, to)) play('gate');
    else if (dungeonSelection(from, to)) play('stairs');
    else if (to.pathname.split('/').pop() === 'dojo.html') play('door');
  });

  function openedGate(url, before, after) {
    // The first five chambers use actual Sacred Keys. Dungeon VI unlocks
    // automatically, and VII–IX have no key requirement.
    const match = /^dungeon([2-5]?)\.html$/.exec(url.pathname.split('/').pop());
    if (!match) return false;
    const key = 'dungeon' + match[1] + 'GateUnlocked';
    return before[key] !== true && after[key] === true &&
      Number.isSafeInteger(before.sacredKeys) && before.sacredKeys > 0 &&
      after.sacredKeys === before.sacredKeys - 1;
  }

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

  // The pond and altar perform asynchronous locked journal transactions.
  // Observe only the actual saved result, never a click or an old basket.
  function fishCountChange(before, after) {
    const old = before.pondFishing?.counts || {};
    const next = after.pondFishing?.counts || {};
    return [...new Set([...Object.keys(old), ...Object.keys(next)])]
      .reduce((sum, id) => sum + (count(next[id]) - count(old[id])), 0);
  }

  function freshDate(before, after) {
    return typeof after === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(after) &&
      after > (typeof before === 'string' ? before : '');
  }

  function fishingSound(page, before, after) {
    if (page === 'pond.html') {
      if (freshDate(before.pondFishing?.lastDate, after.pondFishing?.lastDate) &&
          Array.isArray(after.pondFishing?.lastCatch) &&
          after.pondFishing.lastCatch.length === 3 &&
          fishCountChange(before, after) === 3) return 'net';
    } else if (page === 'fish-king.html') {
      const offered = count(after.fishKingOffered) - count(before.fishKingOffered);
      if (offered > 0 && offered <= 30 && fishCountChange(before, after) === -offered)
        return 'altar';
      if (freshDate(before.fishKingTributeDate, after.fishKingTributeDate) &&
          Array.isArray(after.fishKingTributeRewards) &&
          after.fishKingTributeRewards.length === 3 &&
          fishCountChange(before, after) === -1) return 'altar';
      if (before.sacredBubble !== true && after.sacredBubble === true &&
          after.fishKingOffered === 30) return 'altar';
    }
    return null;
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
      const before = JSON.parse(event.oldValue), after = JSON.parse(event.newValue);
      if (!before || !after) return;
      const fishCue = url.pathname === current.pathname
        ? fishingSound(url.pathname.split('/').pop(), before, after) : null;
      if (fishCue) play(fishCue);
      else if (openedGate(url, before, after)) play('gate');
      else if (wasAttack(url, before, after)) play('slash');
      else if (url.pathname.endsWith('/rabbit.html') &&
          count(after.carrots) < count(before.carrots)) play('eat');
      else if (/^(battle[2-5]?|finale-battle|dojo)\.html$/.test(url.pathname.split('/').pop()) &&
          ateFood(before, after, true)) play('eat');
    } catch (_) {}
  });

  // Optional integration in the existing gallery click helper avoids
  // playing both the old UI click and the new paper sound together.
  return { play, isPageTurn: () => pageClickHandled };
})();
