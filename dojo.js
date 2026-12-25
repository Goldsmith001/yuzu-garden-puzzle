(() => {
  const $ = id => document.getElementById(id);
  const icons = { weapon:'🗡️', fruit:'🍋', mushroom:'🍄', candle:'🕯️' };
  const displayName = (sessionStorage.getItem('yuzuyuPlayerName') || '').trim() || 'Traveler';
  let lastDay = YuzuDojo.localDay();
  let selectedWeapon = '-1';
  let pageIndex = 0;
  let storyFirst = false;
  let storyKind = "essence";
  const currentPages = () => storyKind === "knight" ? YuzuDojo.knightStoryPages() : YuzuDojo.storyPages();
function renderGuardianPanels() {
  const s = YuzuDojoTrials.getStatus();
  const sealList = $('guardianSealList');
  sealList.replaceChildren();
  $('guardianSealPanel').hidden = !!s.active;
  for (const [dungeon, seal] of Object.entries(YuzuGuardianSeals.seals)) {
    const count = s.seals[dungeon] || 0;
    const guardian = YuzuDojoTrials.guardians[dungeon];
    const row = document.createElement('div');
    row.className = 'guardian-seal-row';
    const info = document.createElement('div');
    info.className = 'guardian-seal-info';
    const name = document.createElement('div');
    name.className = 'guardian-seal-name';
    name.textContent = `📜 ${seal.name}`;
    const details = document.createElement('div');
    details.textContent = `${guardian.name} · ${guardian.hp} HP`;
    const owned = document.createElement('div');
    owned.className = 'guardian-seal-count';
    owned.textContent = `Owned: ${count}`;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'dojo-button';
    button.textContent = 'Summon';
    button.disabled = true;
    button.dataset.dungeon = dungeon;
    info.append(name,details,owned);
    row.append(info,button);
    sealList.appendChild(row);
  }
  $('guardianChestPanel').hidden = !s.pendingCount || !!s.active;
  $('guardianChestCount').textContent = `${s.pendingCount} item(s) awaiting collection.`;
  $('guardianClaim').disabled = !s.pendingCount || !!s.active;
  const chestItems = $('guardianChestItems');
  chestItems.replaceChildren();
  const types = {
    weapons:'🗡️',
    fruits:'🍋',
    mushrooms:'🍄',
    honey:'🍯'
  };
  for (const [type, icon] of Object.entries(types)) {
    for (const [grade, count] of Object.entries(s.rewardChest[type])) {
      if (!count) continue;
      const item = YuzuItems.grades[grade];
      const name = type === 'weapons' ? item.weapon
        : type === 'fruits' ? item.fruit
        : type === 'mushrooms' ? YuzuItems.mushrooms[grade].name
        : YuzuItems.honey[grade].name;
      const row = document.createElement('div');
      row.className = 'guardian-chest-row';
      row.style.color = item.color;
      const label = document.createElement('span');
      label.textContent = `${icon} ${name}`;
      const quantity = document.createElement('strong');
      quantity.textContent = `×${count}`;
      row.append(label,quantity);
      chestItems.appendChild(row);
    }
  }
}
  function render() {
    const s = YuzuDojo.getStatus();
    const defeated = s.hp === 0;
    $('dojoHealthFill').style.width = `${s.hp}%`;
    $('dojoHealthText').textContent = `${s.hp} / ${YuzuDojo.MAX_HP} HP`;
    $('dojoDailyStatus').textContent = defeated
      ? 'Daily training complete · Resets at local midnight'
      : 'Daily training available · 3 random common items';
    $('dojoAttackControls').hidden = defeated;
    $('dojoTarget').disabled = defeated;
    $('dojoRewards').hidden = !defeated;
    $('dojoPending').hidden = !s.pendingCount;
    $('dojoPendingText').textContent = `${s.pendingCount} reward(s) waiting for inventory space.`;
    $('dojoReplay').hidden = !s.firstVictory;
    $('dojoKnightReplay').hidden = !s.knightUnlocked;
    $('dojoFirstReward').hidden = !s.treeReward;
    if (s.treeReward) {
      $('dojoFirstReward').textContent = s.treeReward.applied
        ? `First victory bonus: +${s.treeReward.amount} Sacred Tree HP (one time).`
        : 'First victory tree reward is waiting to be saved.';
    }
    const rewards = $('dojoRewardItems');
    rewards.replaceChildren();
    for (const type of s.lastRewards) {
      const item = document.createElement('div');
      item.className = 'dojo-reward';
      const icon = document.createElement('span');
      icon.textContent = icons[type];
      const name = document.createElement('strong');
      name.textContent = YuzuDojo.itemName(type) + ' ×1';
      item.append(icon,name);
      rewards.appendChild(item);
    }
    const active = YuzuEnchantments.describe(s.active);
    $('dojoEffect').hidden = !active;
    $('dojoEffect').textContent = active
      ? `${active.icon} ${active.label} · ${s.active.remaining} practice attack(s) remaining` : '';

    const weaponSelect = $('dojoWeapon');
    weaponSelect.replaceChildren();
    const practice = document.createElement('option');
    practice.value = '-1';
    practice.textContent = 'Practice Sword — 5 damage (free)';
    weaponSelect.appendChild(practice);
    s.weapons.forEach((weapon,index) => {
      const grade = YuzuItems.grades[weapon.grade];
      if (!grade || weapon.uses < 1) return;
      const option = document.createElement('option');
      option.value = String(index);
      const effect = YuzuEnchantments.describe(YuzuEnchantments.fromWeapon(weapon));
      option.textContent = `${grade.weapon} — ${grade.damage} damage${effect ? ' · ' + effect.label : ''}`;
      weaponSelect.appendChild(option);
    });
    if (![...weaponSelect.options].some(o => o.value === selectedWeapon)) selectedWeapon = '-1';
    weaponSelect.value = selectedWeapon;
    renderGuardianPanels();
  }

  function showStory(first = false, kind = "essence") {
    if ($('dojoStory').open) return;
    storyFirst = first;
    storyKind = kind;
    pageIndex = 0;
    drawStory();
    $('dojoStory').showModal();
  }
  function drawStory() {
    const pages = currentPages();
    const page = pages[pageIndex];
    $('dojoStoryTitle').textContent = (storyKind === 'knight' ? 'The Shining Knight I — ' : 'The Forgotten Essence — ') + page.title;
    $('dojoStoryImage').src = page.image;
    $('dojoStoryImage').alt = page.title;
    $('dojoStorySpeaker').textContent = page.speaker;
    $('dojoStoryText').textContent = page.text.replaceAll('{playerName}', () => displayName);
    $('dojoStoryNext').textContent = pageIndex === pages.length - 1 ? 'Finish' : 'Continue';
  }
  function closeStory() {
    if (storyFirst) {
      try {
        if (storyKind === "knight") YuzuDojo.finishKnightStory();
        else YuzuDojo.finishStory();
      }
      catch (error) {
        $('dojoMessage').textContent = 'Story progress could not be saved. You can try again.';
        console.error(error);
      }
    }
    const finishedKind = storyKind;
    $('dojoStory').close();
    storyFirst = false;
    render();
    if (finishedKind === 'essence' && YuzuDojo.getStatus().storySeen) showPendingStory();
  }

  function showPendingStory() {
    const s = YuzuDojo.getStatus();
    if (s.firstVictory && !s.storySeen) showStory(true);
    else if (s.knightUnlocked && !s.knightSeen) showStory(true, 'knight');
  }

  function strike() {
    const s = YuzuDojo.getStatus();
    if (s.hp === 0) { render(); return; }
    try {
      const result = YuzuDojo.attack(Number(selectedWeapon));
      $('dojoMessage').textContent = result.message;
      render();
      if (result.victory) showPendingStory();
    } catch (error) {
      console.error(error);
      $('dojoMessage').textContent = 'Training could not be updated.';
    }
  }

  $('dojoWeapon').addEventListener('change', () => { selectedWeapon = $('dojoWeapon').value; });
  $('dojoAttack').addEventListener('click', strike);
  $('guardianClaim').addEventListener('click', () => {
  try {
    $('dojoMessage').textContent = YuzuDojoTrials.claimRewards();
    render();
  } catch (error) {
    console.error(error);
    $('dojoMessage').textContent = 'Guardian rewards could not be claimed.';
  }
});
  $('dojoTarget').addEventListener('click', strike);
  $('dojoClaim').addEventListener('click', () => {
    try { $('dojoMessage').textContent = YuzuDojo.claimPending(); render(); }
    catch (error) { $('dojoMessage').textContent = 'Could not save your rewards.'; }
  });
  $('dojoReplay').addEventListener('click', () => showStory(!YuzuDojo.getStatus().storySeen));
  $('dojoKnightReplay').addEventListener('click', () => showStory(!YuzuDojo.getStatus().knightSeen, 'knight'));
  $('dojoStorySkip').addEventListener('click', closeStory);
  $('dojoStoryNext').addEventListener('click', () => {
    if (pageIndex + 1 >= currentPages().length) closeStory();
    else { pageIndex++; drawStory(); }
  });
  $('dojoStory').addEventListener('cancel', event => { event.preventDefault(); closeStory(); });
  function refreshDay() {
    const day = YuzuDojo.localDay();
    if (lastDay !== day) {
      lastDay = day;
      $('dojoMessage').textContent = 'A new day has begun. Training is available again.';
      render();
    }
  }
  window.addEventListener('focus', refreshDay);
  window.addEventListener('storage', event => {
    if (event.key === 'yuzuyuGardenJournal') render();
  });
  // Only watch for day rollover, no elapsed-time rewards.
  setInterval(refreshDay, 30000);
  try { YuzuDojo.settleTreeReward(); } catch(error) { console.error(error); }
  render();
  showPendingStory();
})();
