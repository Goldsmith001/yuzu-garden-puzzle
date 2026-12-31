/* Move the rescued rabbit's entrance to the main puzzle illustration.
   Load after the existing game, garden and rabbit scripts. */
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const oldEntrance = get('enterRabbit');
  if (oldEntrance) {
    // Keep the original element: garden.js still updates its hidden state.
    oldEntrance.style.display = 'none';
    oldEntrance.setAttribute('aria-hidden', 'true');
    oldEntrance.tabIndex = -1;
  }

  const returnButton = get('returnToShrine');
  if (returnButton && window.parent !== window &&
      new URLSearchParams(location.search).get('from') === 'puzzle') {
    returnButton.textContent = 'Return to Puzzle';
    returnButton.addEventListener('click', event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      window.parent.postMessage({ type: 'closeGarden' }, location.origin);
    }, true);
  }

  const scene = document.querySelector('.scene');
  const overlay = get('gardenOverlay');
  const frame = get('gardenFrame');
  const tree = get('treeHealth');
  if (!scene || !overlay || !frame || !tree || get('puzzleRabbitHotspot')) return;

  const style = document.createElement('style');
  style.textContent = `
    .scene > #puzzleRabbitHotspot { display: none; }
    .scene.yuzu-final-layout:not(.yuzu-puzzle-focus) > #puzzleRabbitHotspot:not([hidden]) {
      display: block;
      position: absolute;
      left: 13%;
      top: 72.8%;
      width: 9.8%;
      height: 19.3%;
      z-index: 4;
      padding: 0;
      margin: 0;
      border: 0;
      border-radius: 35%;
      background: transparent;
      box-shadow: none;
      color: transparent;
      cursor: pointer;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
    }
    #puzzleRabbitHotspot:focus-visible {
      outline: 2px solid #fff9c8;
      outline-offset: -2px;
    }
  `;
  document.head.appendChild(style);

  const hotspot = document.createElement('button');
  hotspot.id = 'puzzleRabbitHotspot';
  hotspot.type = 'button';
  hotspot.setAttribute('aria-label', 'Visit your rabbit');
  hotspot.title = 'Visit your rabbit';
  hotspot.hidden = true;
  scene.appendChild(hotspot);

  const rescued = () => {
    try {
      return JSON.parse(localStorage.getItem('yuzuyuGardenJournal') || '{}')?.rabbitRescued === true;
    } catch {
      return false;
    }
  };
  const sync = () => { hotspot.hidden = !rescued(); };
  let directVisit = false;

  function resetRoute() {
    if (!directVisit || overlay.open) return;
    directVisit = false;
    frame.src = 'garden.html';
  }

  // Reset the iframe so clicking the Sacred Tree still opens the Garden.
  overlay.addEventListener('close', () => {
    resetRoute();
    sync();
  });
  tree.addEventListener('click', resetRoute, true);

  hotspot.addEventListener('click', () => {
    sync();
    if (hotspot.hidden || overlay.open ||
        scene.classList.contains('yuzu-puzzle-focus') ||
        document.querySelector('dialog[open]') ||
        (get('storyIntro') && !get('storyIntro').hidden) ||
        get('completionBackdrop')?.classList.contains('show') ||
        document.querySelector('.yuzu-finish-animating') ||
        (typeof YuzuMainMenu !== 'undefined' && YuzuMainMenu.isOpen?.())) return;
    // Use the existing Garden entry to pause the timer/music and keep
    // the original story and sound behavior. No duplicated save logic.
    tree.click();
    if (overlay.open) {
      directVisit = true;
      frame.src = 'rabbit.html?from=puzzle';
    }
  });

  window.addEventListener('storage', event => {
    if (event.key === 'yuzuyuGardenJournal' || event.key === null) sync();
  });
  window.addEventListener('pageshow', sync);
  document.addEventListener('visibilitychange', sync);
  // Import/new-game changes normally reload; also refresh when returning
  // from any native dialog, without polling or touching the save.
  document.addEventListener('close', sync, true);
  sync();
})();
