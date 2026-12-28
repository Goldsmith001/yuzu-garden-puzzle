// Secret lantern entrance in the Hidden Forest. Load after pond-entrance.js.
(() => {
  'use strict';
  const scene = document.querySelector('.forest-scene');
  if (!scene || document.getElementById('enterFishKing')) return;
  const KEY = 'yuzuyuGardenJournal';
  const lantern = document.createElement('button');
  lantern.id = 'enterFishKing';
  lantern.type = 'button';
  lantern.setAttribute('aria-label', 'Examine the stone lantern');
  lantern.hidden = true;
  Object.assign(lantern.style, {
    position: 'absolute', zIndex: '1', padding: '0',
    border: '0', borderRadius: '0', background: 'transparent',
    boxShadow: 'none', cursor: 'pointer', touchAction: 'manipulation'
  });
  scene.appendChild(lantern);
  const css = document.createElement('style');
  css.textContent = '#enterFishKing[hidden]{display:none!important} #enterFishKing:focus-visible{outline:2px solid #fff0cf} .forest-scene:has(#enterFishKing) .forest-panel{position:relative;z-index:2}';
  document.head.appendChild(css);

  function available() {
    try {
      const j = JSON.parse(localStorage.getItem(KEY) || '{}');
      return j?.dungeon4GateUnlocked === true &&
        j.rottenOneIntroSeen === true && j.fishKingQuestUnlocked === true &&
        j.sacredBubble !== true && Array.isArray(j.duckStorySeen) && j.duckStorySeen.includes(5);
    } catch { return false; }
  }

  // The actual stone lantern in forest.webp is at x~650–860, y~145–425.
  // Align to the centered, cover-scaled 1672×941 background including crop.
  function position() {
    const w = scene.clientWidth, h = scene.clientHeight;
    if (!w || !h) return false;
    const scale = Math.max(w / 1672, h / 941);
    const x = (w - 1672 * scale) / 2;
    const y = (h - 941 * scale) / 2;
    const left = Math.max(0, x + 650 * scale);
    const top = Math.max(0, y + 145 * scale);
    const right = Math.min(w, x + 860 * scale);
    const bottom = Math.min(h, y + 425 * scale);
    Object.assign(lantern.style, {
      left: left + 'px', top: top + 'px',
      width: Math.max(0, right - left) + 'px',
      height: Math.max(0, bottom - top) + 'px'
    });
    return right > left && bottom > top;
  }

  function refresh() { lantern.hidden = !available() || !position(); }
  lantern.addEventListener('click', () => {
    if (available()) window.location.href = 'fish-king.html';
  });
  if (typeof ResizeObserver === 'function') new ResizeObserver(refresh).observe(scene);
  window.addEventListener('resize', refresh);
  window.addEventListener('pageshow', refresh);
  window.addEventListener('storage', e => { if (e.key === KEY || e.key === null) refresh(); });
  window.addEventListener('message', e => {
    if (e.origin === window.location.origin && e.source === window.parent && e.data?.type === 'refreshGarden') refresh();
  });
  refresh();
})();
