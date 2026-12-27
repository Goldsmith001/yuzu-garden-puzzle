(() => {
  'use strict';
  const KEY = 'yuzuyuGardenJournal';
  const get = id => document.getElementById(id);
  const rod = get('pondRod'), fishButton = get('pondFishButton');
  const status = get('pondFishingStatus'), dialog = get('pondFishDialog');
  const engine = YuzuPondFishing;
  let busy = false;

  function read() {
    const result = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (!result || typeof result !== 'object' || Array.isArray(result)) throw new Error('Invalid save.');
    return result;
  }

  function refresh() {
    try {
      const journal = read();
      if (!engine.unlocked(journal)) {
        window.location.replace('forest.html');
        return;
      }
      const ready = engine.available(journal.pondFishing);
      rod.hidden = false;
      rod.disabled = fishButton.disabled = !ready || busy;
      rod.title = ready ? 'Catch three fish' : 'Fishing available tomorrow';
      status.textContent = ready ? 'The water is calm. Try your luck with the fishing rod.'
        : 'You have finished fishing for today. Come back after midnight.';
    } catch (error) {
      rod.disabled = fishButton.disabled = true;
      status.textContent = 'Could not read your fishing progress.';
    }
  }

  function fishIcon(fish) {
    const image = document.createElement('img');
    image.src = fish.image;
    image.alt = '';
    image.style.cssText = 'width:48px;height:48px;object-fit:contain;vertical-align:middle';
    return image;
  }

  function renderBasket(journal, caught = []) {
    const state = engine.normalize(journal.pondFishing);
    const result = get('pondCatchResult');
    result.replaceChildren();
    if (caught.length) {
      const heading = document.createElement('h3');
      heading.textContent = 'Today’s catch';
      result.appendChild(heading);
      for (const grade of caught) {
        const row = document.createElement('p');
        row.style.color = engine.fish[grade].color;
        const fish = engine.fish[grade];
        row.append(fishIcon(fish), document.createTextNode(' ' + fish.name + ' · ' + fish.grade));
        result.appendChild(row);
      }
    }
    if (state.bottleFound && !state.knightChapter3Seen) {
      const note = document.createElement('p');
      note.style.cssText = 'color:#ffe0a0;font-weight:bold;border:1px solid #b69a62;padding:10px;border-radius:8px';
      note.textContent = '🍾 Message in a Bottle discovered! Bring it to Sir Alaric in Garden Journal → Story.';
      result.appendChild(note);
    }
    const inventory = get('pondFishInventory');
    inventory.replaceChildren();
    for (const [grade, fish] of Object.entries(engine.fish)) {
      if (!state.counts[grade]) continue;
      const row = document.createElement('div');
      row.className = 'pond-fish-row';
      const name = document.createElement('span');
      name.append(fishIcon(fish), document.createTextNode(fish.name + ' · ' + fish.grade + ' · +' + fish.healing + ' HP'));
      name.style.color = fish.color;
      const count = document.createElement('strong');
      count.textContent = '×' + state.counts[grade];
      row.append(name, count);
      inventory.appendChild(row);
    }
    get('pondFishHeading').textContent = caught.length ? 'Fishing Complete!' : 'Your Fish Basket';
    if (!dialog.open) dialog.showModal();
  }

  function attempt() {
    // Read the latest journal inside the lock. Save all three fish and the date together.
    const result = engine.catchFish(read());
    if (!result.ok) return result;
    localStorage.setItem(KEY, JSON.stringify(result.journal));
    return result;
  }

  async function onFish() {
    if (busy) return;
    busy = true;
    rod.disabled = fishButton.disabled = true;
    let message = '';
    try {
      const result = navigator.locks?.request
        ? await navigator.locks.request('yuzuyu-pond-fishing', attempt)
        : attempt();
      if (result.ok) renderBasket(result.journal, result.caught);
      else message = result.message;
    } catch (error) {
      message = 'Could not save your catch. Please try again.';
      console.error('Fishing error:', error);
    } finally {
      busy = false;
      refresh();
      if (message) status.textContent = message;
    }
  }

  rod.addEventListener('click', onFish);
  fishButton.addEventListener('click', onFish);
  get('pondBasketButton').addEventListener('click', () => {
    try { renderBasket(read()); }
    catch (error) { status.textContent = 'Could not open your fish basket.'; }
  });
  window.addEventListener('storage', event => {
    if (event.key === KEY || event.key === null) {
      refresh();
      if (dialog.open) {
        try { renderBasket(read()); } catch (error) {}
      }
    }
  });
  window.addEventListener('pageshow', refresh);
  setInterval(() => { if (!busy && !dialog.open) refresh(); }, 30000);
  refresh();
})();
