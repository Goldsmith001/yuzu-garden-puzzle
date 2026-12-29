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
