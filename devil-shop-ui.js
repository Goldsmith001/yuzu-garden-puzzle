(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const items = {
    rareWeapon: ['🗡️', 'Sacred Blade', '20 damage · 5 uses'],
    epicWeapon: ['⚔️', 'Spirit Katana', '35 damage · 6 uses'],
    legendaryWeapon: ['🗡️', 'Yuzu Divine Blade', '50 damage · 10 uses'],
    legendaryFruit: ['🍋', 'Divine Yuzu ×3', '50 healing HP each'],
    legendaryHoney: ['🍯', 'Sacred Nectar ×3', '50% damage reduction · 5 turns'],
    sacredLantern: ['🏮', 'Sacred Lantern ×3', '20 minutes of exploration each'],
    legendaryMushroom: ['🍄', 'Golden Yuzu Mushroom ×3', 'Legendary mushroom'],
    legendaryBundle: ['🎁', 'Legendary Bundle ×5', 'Five random legendary items']
  };
  const format = number => number.toLocaleString('en-US');
  function updateCountdown() {
    const remaining = Math.max(0,
      Math.ceil((YuzuDevilShop.getRefreshTime() - Date.now()) / 1000));
    const hours = Math.floor(remaining / 3600);
    const minutes = Math.floor(remaining % 3600 / 60);
    const seconds = remaining % 60;
    $('shopCountdown').textContent = [hours, minutes, seconds]
      .map(value => String(value).padStart(2, '0')).join(':');
  }
  function showStatus(message) {
    $('shopStatus').textContent = message;
  }
  function renderGreed(container, loaded) {
    const card = document.createElement('article');
    card.className = 'shop-offer shop-healing';
    card.style.gridColumn = '1 / -1';
    card.innerHTML = `
      <div class="shop-item-icon">💎</div>
      <div class="shop-item-name">Greed — The Price of Life</div>
      <div class="shop-item-description">100 Sacred Crystals per restored HP · Revival available</div>
      <div class="shop-greed">Player: ${loaded.playerHP}/100 HP · ${format(loaded.sacredCrystals)} crystals</div>
    `;
    const buttons = document.createElement('div');
    buttons.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:8px;width:100%;';
    for (const amount of YuzuDevilShop.HEALING_OPTIONS) {
      const quote = YuzuDevilShop.healingQuote(loaded, amount);
      const button = document.createElement('button');
      button.type = 'button';
      const name = amount === 100 ? 'Full recovery' : 'Heal up to ' + amount + ' HP';
      button.textContent = quote.restoredHP
        ? name + ' · +' + quote.restoredHP + ' HP / ' + format(quote.cost) + ' 💎'
        : name + ' · Full health';
      button.disabled = !quote.affordable;
      if (quote.restoredHP && !quote.affordable) button.title = 'Not enough Sacred Crystals';
      button.addEventListener('click', () => confirmHealing(amount, quote));
      buttons.appendChild(button);
    }
    card.appendChild(buttons);
    container.appendChild(card);
  }
  function confirmHealing(amount, quote) {
    if (!window.confirm(
      'Akuma: Your life is precious, Traveler.\n\n' +
      'Restore ' + quote.restoredHP + ' player HP for ' + format(quote.cost) + ' Sacred Crystals?\n' +
      'The Sacred Tree will not lose HP.'
    )) return;
    const result = YuzuDevilShop.purchaseHealing(amount, quote.cost);
    // A real storage event reaches other same-origin frames. Notify this document
    // too, in case the shop is hosted directly beside game.js.
    if (result.success) {
      try {
        window.dispatchEvent(new StorageEvent('storage', {
          key: 'yuzuyuGardenJournal',
          newValue: localStorage.getItem('yuzuyuGardenJournal'),
          storageArea: localStorage,
          url: window.location.href
        }));
      } catch (error) {
        console.warn('Local journal refresh unavailable:', error);
      }
    }
    renderShop();
    if (!result.success) {
      showStatus(result.message);
      return;
    }
    showStatus('Akuma: A delightful bargain... +' + result.restoredHP +
      ' HP for ' + format(result.cost) + ' crystals. You now have ' +
      result.playerHP + '/100 HP.');
  }
  function renderShop() {
    const loaded = YuzuDevilShop.loadShop();
    const container = $('shopOffers');
    container.replaceChildren();
    if (!loaded.success) {
      showStatus(loaded.message);
      return;
    }
    const {state, treeHP} = loaded;
    $('shopTreeHP').textContent = `${treeHP} / ${YuzuTree.MAX_TOTAL_HP}`;
    $('shopSacrificedHP').textContent = `${state.sacrificedHP} HP`;
    renderGreed(container, loaded);
    for (const [id, offer] of Object.entries(YuzuDevilShop.offers)) {
      const [icon, name, description] = items[id];
      const price = YuzuDevilShop.getPrice(id, state);
      const greed = state.purchases[id] * 10;
      const card = document.createElement('article');
      card.className = 'shop-offer';
      card.innerHTML = `
        <div class="shop-item-icon">${icon}</div>
        <div class="shop-item-name">${name}</div>
        <div class="shop-item-description">${description}</div>
        <div class="shop-greed">Devil's Greed: +${greed}%</div>
        <button type="button" ${treeHP < price ? 'disabled' : ''}>
          Sacrifice ${price} HP
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        confirmPurchase(id, name, price, state.day);
      });
      container.appendChild(card);
    }
    updateCountdown();
  }
  function confirmPurchase(id, name, price, day) {
    const confirmed = window.confirm(
      `Purchase ${name} for ${price} Sacred Tree HP?\n\n` +
      `This sacrifice may reduce the Sacred Tree's level.\n` +
      `The sacrifice cannot be undone.`
    );
    if (!confirmed) return;
    if (Math.floor(Date.now() / 86400000) !== day) {
      renderShop();
      showStatus('Daily prices have changed. Please confirm again.');
      return;
    }
    const result = YuzuDevilShop.purchase(id, price);
    renderShop();
    if (!result.success) {
      showStatus(result.message);
      return;
    }
    showStatus(`Akuma: A delightful bargain... ${price} HP sacrificed. Your items await in the Garden Journal.`);
  }
  let currentDay = Math.floor(Date.now() / 86400000);
  setInterval(() => {
    updateCountdown();
    const day = Math.floor(Date.now() / 86400000);
    if (day !== currentDay) {
      currentDay = day;
      renderShop();
      showStatus('Akuma: A new day brings new bargains...');
    }
  }, 1000);
  window.addEventListener('storage', event => {
    if (event.storageArea === localStorage &&
      (event.key === 'yuzuyuGardenJournal' || event.key === 'yuzuyuTreeHP')) {
      renderShop();
    }
  });
  renderShop();
})();
