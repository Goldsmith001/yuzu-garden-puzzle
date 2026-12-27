/* Restored Pond entrance. Load after forest.js in forest.html. */
(() => {
  'use strict';
  const scene = document.querySelector('.forest-scene');
  if (!scene || document.getElementById('enterPond')) return;

  const key = 'yuzuyuGardenJournal';
  const button = document.createElement('button');
  button.id = 'enterPond';
  button.type = 'button';
  button.setAttribute('aria-label', 'Visit the Restored Pond');
  button.title = 'Visit the Restored Pond';
  button.hidden = true;
  scene.appendChild(button);

  // Match the source artwork (1672 × 941) rendered with background-size: cover.
  function positionEntrance() {
    const w = scene.clientWidth;
    const h = scene.clientHeight;
    if (!w || !h) return;
    const scale = Math.max(w / 1672, h / 941);
    const imageW = 1672 * scale;
    const imageH = 941 * scale;
    const left = (w - imageW) / 2 + imageW * 0.735;
    const top = (h - imageH) / 2 + imageH * 0.32;
    const right = left + imageW * 0.18;
    const bottom = top + imageH * 0.17;
    Object.assign(button.style, {
      left: Math.max(0, left) + 'px',
      top: Math.max(0, top) + 'px',
      width: Math.max(0, Math.min(w, right) - Math.max(0, left)) + 'px',
      height: Math.max(0, Math.min(h, bottom) - Math.max(0, top)) + 'px'
    });
  }

  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(positionEntrance).observe(scene);
  }

  window.addEventListener('resize', positionEntrance);

  function unlocked() {
    try {
      const journal = JSON.parse(localStorage.getItem(key) || '{}');
      return Array.isArray(journal?.duckStorySeen) &&
        journal.duckStorySeen.includes(5);
    } catch (error) {
      return false;
    }
  }

  function refresh() {
    button.hidden = !unlocked();
    positionEntrance();
  }

  button.addEventListener('click', () => {
    if (unlocked()) window.location.href = 'pond.html';
  });

  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) refresh();
  });
  window.addEventListener('pageshow', refresh);
  window.addEventListener('message', event => {
    if (event.origin === window.location.origin &&
        event.source === window.parent &&
        event.data?.type === 'refreshGarden') refresh();
  });
  refresh();
})();
