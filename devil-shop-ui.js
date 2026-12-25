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
      (event.key === 'yuzuyuGardenJournal' ||
       event.key === 'yuzuyuTreeHP')) {
      renderShop();
    }
  });
  renderShop();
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
      (event.key === 'yuzuyuGardenJournal' ||
       event.key === 'yuzuyuTreeHP')) {
      renderShop();
    }
  });
  renderShop();
})();
