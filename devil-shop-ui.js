(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const format = number => number.toLocaleString('en-US');
  // Visual only: reuse the existing Journal item-art registry.
  function paintItem(slot, name, size = 44) {
    if (!slot || typeof YuzuItemArt === 'undefined' || typeof YuzuItemArt.paint !== 'function') return;
    try { YuzuItemArt.paint(slot, name, size); } catch (_) { /* Keep original icon. */ }
  }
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
  function renderCrystalBalance(crystals) {
    const anchor = $('shopTreeHP');
    let balance = $('shopCrystalBalance');
    if (!balance) {
      balance = document.createElement('span');
      balance.id = 'shopCrystalBalance';
      balance.style.cssText = 'display:block;margin:6px 0;color:#ffe4a8;font-weight:700;';
      anchor.insertAdjacentElement('afterend', balance);
    }
    balance.textContent = ' Sacred Crystals: ' + format(crystals);
    const crystalIcon = document.createElement('span');
    crystalIcon.style.cssText = 'display:inline-block;vertical-align:middle;margin-right:4px;';
    crystalIcon.textContent = '💎';
    paintItem(crystalIcon, 'Sacred Crystal', 24);
    balance.prepend(crystalIcon);
    balance.hidden = false;
  }
  function renderGreed(container, loaded) {
    const card = document.createElement('article');
    card.className = 'shop-offer shop-healing';
    card.style.gridColumn = '1 / -1';
    card.innerHTML = `
      <div class="shop-item-icon">💎</div>
      <div class="shop-item-name">Greed — The Price of Life</div>
      <div class="shop-item-description">100 Sacred Crystals per restored HP · No daily limit</div>
    `;
    paintItem(card.querySelector('.shop-item-icon'), 'Sacred Crystal');
    renderHealingRow(card, loaded, false);
    renderHealingRow(card, loaded, true);
    container.appendChild(card);
  }
  function renderHealingRow(card, loaded, tree) {
    const hp = tree ? loaded.treeHP : loaded.playerHP;
    const max = tree ? YuzuTree.MAX_TOTAL_HP : 100;
    const options = tree ? YuzuDevilShop.TREE_HEALING_OPTIONS : YuzuDevilShop.HEALING_OPTIONS;
    const label = document.createElement('div');
    label.className = 'shop-greed';
    label.style.cssText = 'color:#ffe4a8;font-weight:700;margin:5px 0;';
    label.textContent = (tree ? '🌳 Sacred Tree HP: ' : '❤️ Player HP: ') + hp + '/' + max +
      (hp === max ? ' — Full health' : !tree && hp === 0 ? ' — Revival available' : '');
    card.appendChild(label);
    const buttons = document.createElement('div');
    buttons.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:8px;width:100%;';
    for (const amount of options) {
      const quote = tree ? YuzuDevilShop.treeHealingQuote(loaded, amount)
        : YuzuDevilShop.healingQuote(loaded, amount);
      const button = document.createElement('button');
      button.type = 'button';
      const full = amount === 'full' || (!tree && amount === 100);
      const name = full ? 'Full recovery' : 'Heal up to ' + amount + ' HP';
      if (quote?.restoredHP) {
        button.textContent = name + ' · +' + quote.restoredHP + ' HP / ' + format(quote.cost) + ' 💎';
      } else {
        button.textContent = name + ' · Up to ' + format((full ? max : amount) * YuzuDevilShop.HEALING_PRICE) + ' 💎';
      }
      button.disabled = !quote?.affordable;
      if (!quote?.restoredHP) button.title = 'Already at full health or invalid HP';
      else if (!quote.affordable) button.title = 'Not enough Sacred Crystals';
      button.addEventListener('click', () => confirmHealing(amount, quote, tree));
      buttons.appendChild(button);
    }
    card.appendChild(buttons);
  }
  async function confirmHealing(amount, quote, tree) {
    if (!quote?.affordable) return;
    const target = tree ? 'Sacred Tree' : 'player';
    if (!await YuzuDevilConfirm.ask(
      'Akuma: Everything has a price.\n\n' +
      'Restore ' + quote.restoredHP + ' ' + target + ' HP for ' + format(quote.cost) + ' Sacred Crystals?\n' +
      (tree ? 'Player HP remains unchanged.' : 'Sacred Tree HP remains unchanged.'),
      { title: 'Greed — The Price of Life', accept: 'Restore HP' }
    )) return;
    const result = tree ? YuzuDevilShop.purchaseTreeHealing(amount, quote.cost)
      : YuzuDevilShop.purchaseHealing(amount, quote.cost);
    if (result.success) {
      // A real storage event reaches other same-origin frames. Also notify
      // this document if the shop shares a document with another UI.
      try {
        for (const key of tree ? ['yuzuyuTreeHP', 'yuzuyuGardenJournal'] : ['yuzuyuGardenJournal']) {
          window.dispatchEvent(new StorageEvent('storage', {
            key,
            newValue: localStorage.getItem(key),
            storageArea: localStorage,
            url: window.location.href
          }));
        }
      } catch (error) {
        console.warn('Local journal refresh unavailable:', error);
      }
    }
    renderShop();
    if (!result.success) {
      showStatus(result.message);
      return;
    }
    showStatus('Akuma: A delightful bargain... +' + result.restoredHP + ' ' + target +
      ' HP for ' + format(result.cost) + ' crystals. You have ' +
      format(result.sacredCrystals) + ' crystals remaining.');
  }
  function renderShop() {
    const loaded = YuzuDevilShop.loadShop();
    const container = $('shopOffers');
    container.replaceChildren();
    if (!loaded.success) {
      const balance = $('shopCrystalBalance');
      if (balance) balance.hidden = true;
      showStatus(loaded.message);
      return;
    }
    const {state, treeHP} = loaded;
    $('shopTreeHP').textContent = `${treeHP} / ${YuzuTree.MAX_TOTAL_HP}`;
    $('shopSacrificedHP').textContent = `${state.sacrificedHP} HP`;
    renderCrystalBalance(loaded.sacredCrystals);
    renderGreed(container, loaded);
    for (const [id, offer] of Object.entries(loaded.offers)) {
      const {icon, name, description} = offer;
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
      paintItem(card.querySelector('.shop-item-icon'), name);
      card.querySelector('.shop-item-name').style.color = YuzuItems.grades[offer.rarity].color;
      card.querySelector('button').addEventListener('click', () => {
        confirmPurchase(id, name, price, state.day);
      });
      container.appendChild(card);
    }
    updateCountdown();
  }
  async function confirmPurchase(id, name, price, day) {
    const confirmed = await YuzuDevilConfirm.ask(
      `Purchase ${name} for ${price} Sacred Tree HP?\n\n` +
      `This sacrifice may reduce the Sacred Tree's level.\n` +
      `The sacrifice cannot be undone.`,
      { title: "Akuma’s Bargain", accept: "Sacrifice " + price + " HP" }
    );
    if (!confirmed) return;
    if (Math.floor(Date.now() / 86400000) !== day) {
      renderShop();
      showStatus('Daily prices have changed. Please confirm again.');
      return;
    }
    const result = YuzuDevilShop.purchase(id, price, day);
    renderShop();
    if (!result.success) {
      showStatus(result.message);
      return;
    }
    document.dispatchEvent(new Event("yuzu-sacrifice-complete"));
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
  paintItem(document.querySelector('#blackPearlOffer .shop-item-icon'), 'Black Pearl');
  renderShop();
})();
