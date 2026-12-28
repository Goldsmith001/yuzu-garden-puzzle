// Adds Dungeon IV to the existing Sacred Depths menu without replacing garden.js.
(() => {
  'use strict';
  const list = document.querySelector('.dungeon-selection-list');
  const third = document.getElementById('selectDungeon3');
  if (!list || !third || document.getElementById('selectDungeon4')) return;

  const card = document.createElement('button');
  card.id = 'selectDungeon4';
  card.className = 'dungeon-selection-card';
  card.type = 'button';
  card.disabled = true;
  const image = document.createElement('img');
  image.src = 'assets/dungeon4/rotten-one.webp';
  image.alt = 'The Rotten One';
  const info = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = 'Dungeon IV';
  const name = document.createElement('span');
  name.textContent = 'The Putrid Abyss';
  const description = document.createElement('small');
  description.textContent = '120 min · 350 crystals per checkpoint';
  const status = document.createElement('span');
  status.id = 'dungeon4Status';
  info.append(title, name, description);
  card.append(image, info, status);
  const placeholder = [...list.querySelectorAll('.dungeon-selection-locked')]
    .find(el => /Dungeon\s+IV\b/i.test(el.textContent));
  if (placeholder) placeholder.replaceWith(card);
  else third.after(card);

  function refresh() {
    try {
      const journal = JSON.parse(localStorage.getItem('yuzuyuGardenJournal') || '{}') || {};
      card.disabled = YuzuTree.getProgress().level < 4;
      status.textContent = card.disabled
        ? '🔒 Requires Sacred Yuzu Tree Lv.4'
        : journal.rottenOneHP === 0 && journal.rottenOneVictorySeen === true
          ? '✓ Guardian defeated — Search available'
          : journal.sacredBubble === true
          ? 'Sacred Bubble obtained'
          : journal.fishKingQuestUnlocked === true
            ? 'Sacred Bubble required'
            : 'Available';
    } catch (error) {
      card.disabled = true;
      status.textContent = 'Could not load progress';
    }
  }
  card.addEventListener('click', () => {
    refresh();
    if (!card.disabled) window.location.href = 'dungeon4.html';
  });
  document.getElementById('enterDungeon')?.addEventListener('click', refresh);
  window.addEventListener('storage', refresh);
  refresh();
})();
