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
