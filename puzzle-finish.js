/* Visual-only finale. Does not read or write saves, HP, or rewards. */
const YuzuPuzzleFinish = (() => {
  'use strict';
  let active = null;
  const pictureCSS = url => `url(${JSON.stringify(String(url))})`;

  function reset(board) {
    if (active?.board === board) active.finish(false);
    board.classList.remove('yuzu-finish-animating', 'yuzu-finish-complete');
    board.style.removeProperty('--yuzu-finish-picture');
  }

  function complete(board, url) {
    board.style.setProperty('--yuzu-finish-picture', pictureCSS(url));
    board.classList.add('yuzu-finish-complete');
  }

  function element(className, parent) {
    const el = document.createElement('div');
    el.className = className;
    parent.appendChild(el);
    return el;
  }

  function play(board, src, size, impactSound) {
    if (active) return active.promise;
    if (!board || !src || ![3,4,5].includes(size)) return Promise.resolve();
    if (document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      complete(board, src);
      return Promise.resolve();
    }
    const cells = [...board.children];
    if (cells.length !== size * size) return Promise.resolve();
    const host = document.fullscreenElement || document.body;
    const overlay = document.createElement('div');
    overlay.className = 'yuzu-finish-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    host.appendChild(overlay);

    let resolve, finished = false, beginTimer, finishTimer, impactTimer;
    let riseSound, slamSound, reachedImpact = false;
    const promise = new Promise(done => { resolve = done; });
    const blocked = event => {
      if (event.type !== 'click' && (event.ctrlKey || event.metaKey || event.altKey)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    const stop = () => finish(true);
    function finish(showImage = true) {
      if (finished) return;
      finished = true;
      clearTimeout(beginTimer); clearTimeout(finishTimer); clearTimeout(impactTimer);
      riseSound?.stop();
      if (!reachedImpact || !showImage || document.hidden) slamSound?.stop();
      document.removeEventListener('keydown', blocked, true);
      document.removeEventListener('keyup', blocked, true);
      document.removeEventListener('click', blocked, true);
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('resize', stop);
      document.removeEventListener('fullscreenchange', stop);
      overlay.remove();
      board.classList.remove('yuzu-finish-animating');
      if (showImage) complete(board, src);
      active = null;
      resolve();
    }
    function hidden() { if (document.hidden) stop(); }
    active = { board, promise, finish };
    document.addEventListener('keydown', blocked, true);
    document.addEventListener('keyup', blocked, true);
    document.addEventListener('click', blocked, true);
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('resize', stop);
    document.addEventListener('fullscreenchange', stop);

    // Let the final ordinary tile movement finish before lifting the entire image.
    beginTimer = setTimeout(() => {
      try {
        const rects = cells.map(cell => cell.getBoundingClientRect());
        const first = rects[0], last = rects[rects.length - 1];
        const w = last.right - first.left, h = last.bottom - first.top;
        if (w <= 0 || h <= 0) { stop(); return; }
        element('yuzu-finish-dimmer', overlay);
        const stage = element('yuzu-finish-stage', overlay);
        Object.assign(stage.style, {
          left: first.left + 'px', top: first.top + 'px',
          width: w + 'px', height: h + 'px'
        });
        element('yuzu-finish-light', stage);
        const image = pictureCSS(src);
        rects.forEach((rect, i) => {
          const r = Math.floor(i / size), c = i % size;
          const missing = i === cells.length - 1;
          const p = element('yuzu-finish-piece' + (missing ? ' missing' : ''), stage);
          Object.assign(p.style, {
            left: (rect.left - first.left) + 'px', top: (rect.top - first.top) + 'px',
            width: rect.width + 'px', height: rect.height + 'px',
            backgroundImage: image, backgroundSize: (size * 100) + '% ' + (size * 100) + '%',
            backgroundPosition: (c / (size - 1) * 100) + '% ' + (r / (size - 1) * 100) + '%'
          });
          const spread = Math.max(12, Math.min(42, w * .07));
          p.style.setProperty('--x', ((c / (size - 1) - .5) * spread * 2) + 'px');
          p.style.setProperty('--y', ((r / (size - 1) - .5) * spread * 1.5 - spread * .42) + 'px');
          p.style.setProperty('--angle', ((c / (size - 1) - .5) * 5) + 'deg');
        });
        const whole = element('yuzu-finish-whole', stage);
        whole.style.backgroundImage = image;
        element('yuzu-finish-flash', stage);
        element('yuzu-finish-impact', stage);
        for (let i = 0; i < 20; i++) {
          const spark = element('yuzu-finish-spark', stage);
          const angle = i * Math.PI * 2 / 20;
          const x = Math.cos(angle) * w * .47, y = Math.sin(angle) * h * .47;
          spark.style.setProperty('--sx', x + 'px');
          spark.style.setProperty('--sy', y + 'px');
          spark.style.setProperty('--ex', x * 1.36 + 'px');
          spark.style.setProperty('--ey', y * 1.36 + 'px');
        }
        board.classList.add('yuzu-finish-animating');
        // Play the rising magic and impact exactly with the existing visual timeline.
        if (typeof YuzuGameSFX !== 'undefined') riseSound = YuzuGameSFX.play('rise');
        impactTimer = setTimeout(() => {
          reachedImpact = true;
          if (typeof YuzuGameSFX !== 'undefined') slamSound = YuzuGameSFX.play('slam');
          if (!slamSound && typeof impactSound === 'function') {
            try { Promise.resolve(impactSound()).catch(() => {}); } catch (_) {}
          }
        }, 1700);
        finishTimer = setTimeout(stop, 2150);
      } catch (error) {
        console.warn('Puzzle finale skipped:', error);
        stop();
      }
    }, 200);
    return promise;
  }
  return { play, reset };
})();

// Sakura Board Flip — visual-only, separate from the victory animation.
const YuzuPuzzleFlip = (() => {
  'use strict';
  const DURATION = 750;
  const PETAL_END = 1450;
  let active = null;
  const reduced = () => document.hidden ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const create = (className, parent) => {
    const el = document.createElement('div');
    el.className = className;
    if (parent) parent.appendChild(el);
    return el;
  };

  function cancel() {
    active?.dispose();
  }

  function beforeDraw() {
    active?.interruptTurn();
  }

  // A non-interactive visual copy, never a second playable puzzle.
  function snapshot(board) {
    const face = document.createElement('div');
    face.className = 'board yuzu-flip-face';
    face.style.gridTemplateColumns = board.style.gridTemplateColumns;
    face.style.gridTemplateRows = board.style.gridTemplateRows;
    if (board.classList.contains('yuzu-locked-preview') && board.firstElementChild) {
      face.classList.add('yuzu-locked-preview');
      const preview = board.firstElementChild.cloneNode(true);
      preview.classList.remove('yuzu-lock-opening');
      preview.querySelectorAll('.yuzu-unlock-key, .yuzu-unlock-petal').forEach(node => node.remove());
      face.appendChild(preview);
      return face;
    }
    if (board.classList.contains('yuzu-finish-complete')) {
      const css = getComputedStyle(board);
      face.style.backgroundImage = css.backgroundImage;
      face.style.backgroundSize = css.backgroundSize;
      face.style.backgroundPosition = css.backgroundPosition;
      face.style.backgroundRepeat = css.backgroundRepeat;
      face.style.backgroundOrigin = css.backgroundOrigin;
      face.style.backgroundClip = css.backgroundClip;
      return face;
    }
    for (const tile of board.children) {
      const piece = create(tile.classList.contains('empty') ? 'tile empty' : 'tile', face);
      piece.style.backgroundImage = tile.style.backgroundImage;
      piece.style.backgroundSize = tile.style.backgroundSize;
      piece.style.backgroundPosition = tile.style.backgroundPosition;
    }
    return face;
  }

  function capture(board) {
    cancel();
    if (reduced() || !board?.children.length ||
        board.classList.contains('yuzu-finish-animating')) return null;
    try {
      const {width, height} = board.getBoundingClientRect();
      if (width <= 0 || height <= 0) return null;
      return snapshot(board);
    } catch (error) {
      console.warn('Sakura flip capture skipped:', error);
      return null;
    }
  }

  function petals(layer) {
    for (let i = 0; i < 12; i++) {
      const petal = create('yuzu-flip-petal', layer);
      const side = i % 2 ? 1 : -1;
      const row = Math.floor(i / 2);
      petal.style.left = side < 0 ? '3%' : '97%';
      petal.style.top = (10 + row * 12) + '%';
      petal.style.setProperty('--petal-x', (side * (12 + row * 5)) + 'px');
      petal.style.setProperty('--petal-fall', (45 + (i % 4) * 22) + 'px');
      petal.style.setProperty('--petal-tilt', (side * (135 + i * 22)) + 'deg');
      petal.style.setProperty('--petal-size', (8 + (i % 4) * 2) + 'px');
      petal.style.setProperty('--petal-delay', (255 + (i % 6) * 38) + 'ms');
      petal.style.setProperty('--petal-time', (770 + (i % 3) * 95) + 'ms');
    }
  }

  function play(board, oldFace, impactSound) {
    if (!oldFace || reduced() || !board?.parentElement ||
        !board.children.length || board.classList.contains('yuzu-finish-animating')) return;
    cancel();
    let layer, card, soundTimer, endTimer, petalsTimer;
    let disposed = false, landed = false;
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const hide = () => { if (document.hidden) dispose(); };
    const motionChange = () => { if (reduceQuery.matches) dispose(); };

    function land() {
      if (disposed || landed) return;
      landed = true;
      clearTimeout(soundTimer);
      card?.remove();
      board.classList.remove('yuzu-flip-hidden');
    }
    function dispose() {
      if (disposed) return;
      land();
      disposed = true;
      clearTimeout(soundTimer);
      clearTimeout(endTimer);
      clearTimeout(petalsTimer);
      document.removeEventListener('visibilitychange', hide);
      document.removeEventListener('fullscreenchange', dispose);
      window.removeEventListener('resize', dispose);
      reduceQuery.removeEventListener?.('change', motionChange);
      layer?.remove();
      if (active?.dispose === dispose) active = null;
    }

    try {
      const nextFace = snapshot(board);
      layer = create('yuzu-flip-layer', board.parentElement);
      layer.setAttribute('aria-hidden', 'true');
      const stage = create('yuzu-flip-stage', layer);
      card = create('yuzu-flip-card', stage);
      oldFace.classList.add('yuzu-flip-front');
      nextFace.classList.add('yuzu-flip-back');
      card.append(oldFace, nextFace);
      create('yuzu-flip-edge', card);
      petals(layer);
      board.classList.add('yuzu-flip-hidden');
      active = { dispose, interruptTurn: () => { if (!landed) dispose(); } };

      // The wooden scrape/thunk already used by tile movement respects
      // the game's current SFX toggle and volume. No new audio asset.
      soundTimer = setTimeout(() => {
        if (disposed || landed || document.hidden) return;
        try { Promise.resolve(impactSound?.()).catch(() => {}); } catch (_) {}
      }, 640);

      card.addEventListener('animationend', event => {
        if (event.target === card && event.animationName === 'yuzuSakuraFlip') land();
      });
      endTimer = setTimeout(land, DURATION + 25);
      petalsTimer = setTimeout(dispose, PETAL_END);
      document.addEventListener('visibilitychange', hide);
      document.addEventListener('fullscreenchange', dispose);
      window.addEventListener('resize', dispose);
      reduceQuery.addEventListener?.('change', motionChange);
    } catch (error) {
      console.warn('Sakura flip skipped:', error);
      dispose();
    }
  }

  return { capture, play, cancel, beforeDraw };
})();

// Final painted puzzle layout: same live board, timer, and audio controls.
const YuzuPuzzleFocus = (() => {
  'use strict';
  let hooks, scene, toggle, next, previous, exit, sizeLabel, audio;
  let active = false;
  function refresh() {
    if (!hooks) return;
    const state = hooks.getState();
    toggle.disabled = !state.ready;
    next.disabled = !state.hasNext;
    next.title = state.hasNext ? 'Next picture' : 'Last picture';
    previous.disabled = !state.hasPrevious;
    const nextSize = state.size === 5 ? 3 : state.size + 1;
    sizeLabel.textContent = state.size + '×' + state.size;
    sizeLabel.disabled = !state.ready;
    sizeLabel.title = 'Switch to ' + nextSize + '×' + nextSize;
    sizeLabel.setAttribute('aria-label',
      'Current difficulty ' + state.size + '×' + state.size + '. ' + sizeLabel.title);
  }
  function refreshAudio() {
    if (!hooks) return;
    const { music, effects } = hooks.getAudio();
    for (const [id, enabled, name] of [
      ['bgmToggle', music, 'Music'], ['seToggle', effects, 'Sound effects']
    ]) {
      const button = document.getElementById(id);
      if (!button) continue;
      button.setAttribute('aria-pressed', String(enabled));
      button.setAttribute('aria-label', name + (enabled ? ' on' : ' off'));
      button.title = name + (enabled ? ' on — click to mute' : ' off — click to enable');
    }
    // Older menu versions only refreshed this shortcut after closing the journal.
    const menu = document.getElementById('mainMenuButton');
    if (menu && menu.parentElement === audio) menu.hidden = hooks.menuOpen();
  }
  function canInteract() {
    return !!hooks && hooks.canInteract();
  }
  function setActive(value) {
    if (active === value || !canInteract()) return;
    if (typeof YuzuPuzzleFlip !== 'undefined') YuzuPuzzleFlip.cancel();
    active = value;
    scene.classList.toggle('yuzu-puzzle-focus', active);
    toggle.hidden = active;
    toggle.setAttribute('aria-pressed', String(active));
    next.hidden = !active;
    previous.hidden = !active;
    exit.hidden = !active;
    sizeLabel.hidden = !active;
    refresh();
    try { hooks.playSound?.(); } catch (_) {}
    (active ? exit : toggle).focus({preventScroll: true});
  }
  function makeButton(id, label) {
    const button = document.createElement('button');
    button.type = 'button';
    button.id = id;
    button.className = 'wood-btn';
    button.textContent = label;
    button.setAttribute('aria-label', label);
    return button;
  }
  function mount(callbacks) {
    if (hooks) return;
    scene = document.querySelector('.scene');
    const navigation = scene?.querySelector('.gallery-buttons');
    audio = scene?.querySelector('.audio-controls');
    if (!scene || !navigation || !audio) return;
    hooks = callbacks;
    scene.classList.add('yuzu-final-layout');
    // Keep originals in place; only change their positions in CSS.
    toggle = makeButton('focusToggle', 'Focus');
    next = makeButton('focusNextPuzzle', 'Next puzzle');
    previous = makeButton('focusPreviousPuzzle', '◀ Previous');
    exit = makeButton('focusExit', 'Exit Focus');
    sizeLabel = document.createElement('button');
    sizeLabel.type = 'button';
    sizeLabel.id = 'focusSize';
    toggle.setAttribute('aria-pressed', 'false');
    next.hidden = true;
    previous.hidden = true;
    exit.hidden = true;
    sizeLabel.hidden = true;
    navigation.append(toggle, next, exit);
    scene.append(sizeLabel, previous);
    toggle.addEventListener('click', () => setActive(true));
    exit.addEventListener('click', () => setActive(false));
    next.addEventListener('click', () => {
      refresh();
      if (active && !next.disabled && canInteract()) hooks.onNext();
    });
    previous.addEventListener('click', () => {
      refresh();
      if (active && !previous.disabled && canInteract()) hooks.onPrevious();
    });
    sizeLabel.addEventListener('click', () => {
      if (!active || !canInteract()) return;
      const state = hooks.getState();
      if (!state.ready || ![3, 4, 5].includes(state.size)) return;
      const nextSize = state.size === 5 ? 3 : state.size + 1;
      // Use the ordinary difficulty handler, including its flip, sound,
      // locked-picture checks, timer reset and gallery synchronisation.
      scene.querySelector('[data-size="' + nextSize + '"]')?.click();
      refresh();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && active && !event.defaultPrevented && canInteract()) {
        event.preventDefault();
        setActive(false);
      }
    });
    window.addEventListener('yuzuyu-audio-settings', refreshAudio);
    refresh();
    refreshAudio();
    // Decode the single focus background before it is first displayed.
    const image = new Image();
    image.src = 'assets/puzzle-focus-background.webp';
  }
  return { mount, refresh, canInteract, isActive: () => active };
})();

// The Sacred Unlock: cosmetic lock/key, never an inventory item or a gate.
const YuzuPuzzleUnlock = (() => {
  'use strict';
  let active = null;
  const make = (cls, parent) => {
    const el = document.createElement('div');
    el.className = cls;
    if (parent) parent.appendChild(el);
    return el;
  };
  function cancel() {
    active?.stop(false);
  }
  function clear(board) {
    cancel();
    if (board.classList.contains('yuzu-locked-preview')) {
      board.classList.remove('yuzu-locked-preview');
      board.replaceChildren();
      board.setAttribute('aria-label', 'Sliding picture puzzle');
    }
  }
  function show(board, src, locked) {
    const preview = make('yuzu-lock-preview');
    const picture = make('yuzu-lock-picture', preview);
    picture.style.backgroundImage = 'url(' + JSON.stringify(String(src)) + ')';
    const center = make('yuzu-lock-center', preview);
    const lock = make('yuzu-lock-medallion', center);
    make('yuzu-lock-shackle', lock);
    const body = make('yuzu-lock-body', lock);
    make('yuzu-lock-keyhole', body);
    if (locked) {
      const label = make('yuzu-lock-caption', center);
      label.textContent = 'Complete the previous puzzle to unlock';
    }
    preview.setAttribute('aria-hidden', 'true');
    board.classList.add('yuzu-locked-preview');
    board.setAttribute('aria-label', locked ? 'Locked puzzle — view only' : 'Newly unlocked picture');
    board.replaceChildren(preview);
  }
  function play(board, delay, onDone, sound) {
    cancel();
    const frame = board.querySelector('.yuzu-lock-preview');
    if (!frame) { onDone(); return; }
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || document.hidden) { onDone(); return; }
    let startTimer, soundTimer, endTimer, stopped = false;
    function stop(complete) {
      if (stopped) return;
      stopped = true;
      clearTimeout(startTimer); clearTimeout(soundTimer); clearTimeout(endTimer);
      document.removeEventListener('visibilitychange', hidden);
      motion.removeEventListener?.('change', reducedChanged);
      frame.classList.remove('yuzu-lock-opening');
      if (active?.stop === stop) active = null;
      if (complete) onDone();
    }
    function hidden() { if (document.hidden) stop(true); }
    function reducedChanged() { if (motion.matches) stop(true); }
    active = {stop};
    document.addEventListener('visibilitychange', hidden);
    motion.addEventListener?.('change', reducedChanged);
    startTimer = setTimeout(() => {
      if (stopped) return;
      try {
      const key = make('yuzu-unlock-key', frame.querySelector('.yuzu-lock-center'));
      key.setAttribute('aria-hidden', 'true');
      for (let i=0; i<10; i++) {
        const petal = make('yuzu-unlock-petal', frame);
        const angle = i * 2 * Math.PI / 10;
        petal.style.setProperty('--dx', (Math.cos(angle) * 145) + 'px');
        petal.style.setProperty('--dy', (Math.sin(angle) * 110 + 35) + 'px');
      }
      frame.classList.add('yuzu-lock-opening');
      soundTimer = setTimeout(() => { if (!stopped) { try { sound?.(); } catch (_) {} } }, 720);
      endTimer = setTimeout(() => stop(true), 1550);
      } catch (error) {
        console.warn('Puzzle key reveal skipped:', error);
        stop(true);
      }
    }, Math.max(0, delay));
  }
  return {clear, show, play, cancel};
})();
