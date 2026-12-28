// Sacred Barrier — one-time restoration after the Fourth Calamity.
(() => {
  'use strict';
  const KEY = 'yuzuyuGardenJournal';
  const COST = 40000;
  const list = document.querySelector('.dungeon-selection-list');
  if (!list || document.getElementById('sacredBarrierCard')) return;

  const card = document.createElement('button');
  card.id = 'sacredBarrierCard';
  card.type = 'button';
  card.hidden = true;
  card.innerHTML = '<strong>✧ Sacred Barrier</strong><span id="sacredBarrierCardStatus"></span>';
  const fifth = [...list.querySelectorAll('.dungeon-selection-locked')]
    .find(el => /Dungeon\s+V\b/i.test(el.textContent));
  if (fifth) fifth.before(card);
  else list.appendChild(card);

  const dialog = document.createElement('dialog');
  dialog.id = 'sacredBarrierDialog';
  dialog.setAttribute('aria-labelledby', 'sacredBarrierTitle');
  dialog.innerHTML = `
    <h2 id="sacredBarrierTitle">The Sacred Barrier</h2>
    <div id="sacredBarrierOffer">
      <p>Yuzuyu: Before we confront my other self, we must seal the darkness beneath the Sacred Yuzu Tree. Offer 40,000 Sacred Crystals to restore its barrier.</p>
      <p id="sacredBarrierBalance"></p>
      <progress id="sacredBarrierProgress" max="40000" value="0" aria-label="Sacred Crystal progress"></progress>
      <p class="sacred-barrier-cost">A one-time offering of 40,000 Sacred Crystals.</p>
      <button id="sacredBarrierRestore" type="button">Restore the Barrier</button>
    </div>
    <div id="sacredBarrierStory" hidden>
      <img src="assets/garden/sacred-barrier.webp" alt="The Sacred Yuzu Tree enclosed by a radiant golden barrier">
      <p id="sacredBarrierSpeaker"></p>
      <p id="sacredBarrierText" aria-live="polite"></p>
      <button id="sacredBarrierNext" type="button">Continue</button>
    </div>
    <p id="sacredBarrierError" role="alert" hidden></p>
    <button id="sacredBarrierClose" type="button">Return</button>`;
  document.body.appendChild(dialog);

  const $ = id => document.getElementById(id);
  const pages = [
    { speaker: 'Yuzuyu', text: 'May the light of the sacred crystals bind the darkness beneath these roots. Let no evil escape the Sacred Yuzu Tree.' },
    { speaker: 'Koharu', text: 'Look! The entire tree is surrounded by light. The barrier is holding!' },
    { speaker: 'Yuzuyu', text: 'The darkness is sealed, but our battle is not over. It is time to face my other self and reclaim my full power. After that, we shall confront the Overlord and his two servants.' }
  ];
  let page = 0;
  let busy = false;

  function read() {
    const j = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('Invalid garden journal');
    return j;
  }
  function balance(j) {
    return Number.isSafeInteger(j.sacredCrystals) && j.sacredCrystals >= 0 ? j.sacredCrystals : 0;
  }
  function eligible(j) {
    return YuzuTree.getProgress().level >= 4 &&
      j.rottenOneHP === 0 && j.rottenOneVictorySeen === true;
  }
  function refresh() {
    try {
      const j = read();
      const ready = eligible(j);
      const restored = j.barrierRestored === true;
      card.hidden = !ready && !restored;
      $('sacredBarrierCardStatus').textContent = restored
        ? '✓ Barrier restored — View the ceremony'
        : balance(j).toLocaleString('en-US') + ' / 40,000 Sacred Crystals';
      if (fifth) fifth.textContent = restored && ready
        ? 'Dungeon V — Awaiting the next chapter'
        : ready ? '🔒 Dungeon V — Restore the Sacred Barrier' : '🔒 Dungeon V — Undiscovered';
      if (dialog.open && !$('sacredBarrierOffer').hidden) renderOffer(j);
    } catch (error) {
      console.error('Sacred Barrier:', error);
      card.hidden = true;
    }
  }
  function renderOffer(j) {
    $('sacredBarrierOffer').hidden = false;
    $('sacredBarrierStory').hidden = true;
    $('sacredBarrierBalance').textContent = balance(j).toLocaleString('en-US') + ' / 40,000 Sacred Crystals';
    $('sacredBarrierProgress').value = Math.min(COST, balance(j));
    const canRestore = eligible(j) && !j.barrierRestored && balance(j) >= COST;
    $('sacredBarrierRestore').disabled = !canRestore || busy;
    $('sacredBarrierRestore').textContent = j.barrierRestored === true ? 'Barrier already restored' :
      !eligible(j) ? 'Defeat the Fourth Calamity first' : balance(j) < COST ? 'Not enough Sacred Crystals' : 'Restore the Barrier';
  }
  function renderStory() {
    $('sacredBarrierOffer').hidden = true;
    $('sacredBarrierStory').hidden = false;
    $('sacredBarrierSpeaker').textContent = pages[page].speaker;
    $('sacredBarrierText').textContent = pages[page].text;
    $('sacredBarrierNext').textContent = page === pages.length - 1 ? 'Finish' : 'Continue';
  }
  function error(message) {
    $('sacredBarrierError').textContent = message;
    $('sacredBarrierError').hidden = false;
  }
  card.addEventListener('click', () => {
    try {
      const j = read();
      if (!eligible(j) && j.barrierRestored !== true) return;
      $('sacredBarrierError').hidden = true;
      if (j.barrierRestored === true) { page = 0; renderStory(); }
      else renderOffer(j);
      if (!dialog.open) dialog.showModal();
    } catch (e) { console.error('Sacred Barrier:', e); }
  });
  $('sacredBarrierRestore').addEventListener('click', () => {
    if (busy) return;
    busy = true;
    $('sacredBarrierRestore').disabled = true;
    $('sacredBarrierError').hidden = true;
    try {
      const j = read();
      if (j.barrierRestored === true) { page = 0; renderStory(); return; }
      if (!eligible(j)) { error('Complete the Fourth Calamity victory story first.'); return; }
      if (balance(j) < COST) { error('You need 40,000 Sacred Crystals.'); return; }
      // Save both the deduction and the permanent flag in the same journal write.
      j.sacredCrystals = balance(j) - COST;
      j.barrierRestored = true;
      localStorage.setItem(KEY, JSON.stringify(j));
      // A visual refresh is separate from the successful one-time payment.
      try {
        if (typeof updateGarden === 'function') updateGarden();
      } catch (visualError) {
        console.error('Garden background refresh:', visualError);
      }
      page = 0;
      renderStory();
    } catch (e) {
      console.error('Sacred Barrier restoration:', e);
      error('Could not restore the barrier. No further offering will be taken until you try again.');
    } finally { busy = false; refresh(); }
  });
  $('sacredBarrierNext').addEventListener('click', () => {
    if (page === pages.length - 1) dialog.close();
    else { page++; renderStory(); }
  });
  $('sacredBarrierClose').addEventListener('click', () => dialog.close());
  document.getElementById('enterDungeon')?.addEventListener('click', refresh);
  window.addEventListener('storage', refresh);
  window.addEventListener('message', event => {
    if (event.origin === window.location.origin && event.source === window.parent &&
        event.data?.type === 'refreshGarden') refresh();
  });
  refresh();
})();
