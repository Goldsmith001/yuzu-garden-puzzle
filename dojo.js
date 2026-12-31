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

  function fillGuardianSelect(id, options, emptyText) {
  const select = $(id);
  const previous = select.value;
  select.replaceChildren();
  for (const item of options) {
    const option = document.createElement('option');
    option.value = item.value;
    option.textContent = item.label;
    option.style.color = item.color;
    select.appendChild(option);
  }
  if (!options.length) {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = emptyText;
    select.appendChild(option);
  }
  if (options.some(item => item.value === previous)) select.value = previous;
  select.disabled = !options.length;
}
  let guardianCategory=0;
  const guardianTabs=document.createElement('div');guardianTabs.className='guardian-combat-tabs';
  guardianTabs.style.cssText='display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:6px 0';
  const guardianWeaponRow=$('guardianWeapon').parentElement;
  guardianWeaponRow.before(guardianTabs);
  ['Swords','Arrows','Shurikens','Foods'].forEach((name,i)=>{const b=document.createElement('button');b.type='button';b.className='dojo-button';b.style.cssText='min-width:0;padding:5px 2px;font-size:clamp(10px,1.3vw,15px)';b.textContent=name;b.onclick=()=>{guardianCategory=i;renderGuardianCombat(YuzuDojoTrials.getStatus());};guardianTabs.append(b);});
  function renderGuardianCombat(s) {
  if (s.active && YuzuWeaponMerge.sync()) s = YuzuDojoTrials.getStatus();
  const stage = document.querySelector('.dojo-stage');
  if (s.active) {
    stage.dataset.guardian = String(s.active.dungeon);
    $('dojoStageTitle').textContent = s.guardianName;
    $('dojoStageSubtitle').textContent = 'Sacred Guardian Trial';
    stage.setAttribute('aria-label',s.guardianName);
  } else {
    delete stage.dataset.guardian;
    $('dojoStageTitle').textContent = 'Sacred Training Hall';
    $('dojoStageSubtitle').textContent = 'Wooden Training Dummy';
    stage.setAttribute('aria-label','Sacred Training Hall');
  }
  $('guardianCombatPanel').hidden = !s.active;
  $('guardianPlayerStatus').hidden = !s.active;
  if (!s.active) return;
  
  $('guardianCombatName').textContent = s.guardianName;
  $('dojoHealthFill').style.width = `${s.bossHP / s.bossMaxHP * 100}%`;
  $('dojoHealthText').textContent = `${s.bossHP} / ${s.bossMaxHP} HP`;
  $('guardianPlayerFill').style.width = `${s.playerHP}%`;
  $('guardianPlayerText').textContent = `${s.playerHP} / ${s.playerMaxHP} HP`;
  YuzuStamina.mount('guardianPlayerFill');
  YuzuCombatFeedback.mount('guardianPlayerFill',s.battleEffect,s.honeyEffect,s.warning);
  $('guardianTurn').textContent = `Turn ${s.nextTurn}`;
  $('guardianWarning').hidden = !s.warning;
  $('guardianWarning').textContent = s.warning;
  const effect = YuzuEnchantments.describe(s.battleEffect);
  $('guardianBattleEffect').hidden = !effect;
  $('guardianBattleEffect').textContent = effect
    ? `${effect.icon} ${effect.label} · ${s.battleEffect.remaining} turn(s) remaining`
    : '';
  const honey = s.honeyEffect ? YuzuItems.honey[s.honeyEffect.grade] : null;
  $('guardianHoneyEffect').hidden = !honey;
  $('guardianHoneyEffect').textContent = honey
    ? `🍯 ${honey.name} · ${Math.round(honey.reduction * 100)}% protection · ${s.honeyEffect.remaining} turn(s) remaining`
    : '';
  const weapons = [];
  YuzuWeaponMerge.entries(s.weapons).forEach(({weapon,index,count}) => {
    const grade = YuzuItems.grades[weapon.grade];
    if (!grade || weapon.uses < 1) return;
    const coating = YuzuEnchantments.describe(YuzuEnchantments.fromWeapon(weapon));
    weapons.push({
      value:String(index),
      label:`${grade.weapon}${YuzuWeaponMerge.suffix(count)} · ${YuzuEnchantments.weaponDamage(weapon)} base DMG · ${weapon.uses}/${grade.uses} uses${coating ? ' · ' + coating.label : ''}`,
      color:grade.color
    });
  });
  for(const shot of YuzuRanged.currentOptions()){
    weapons.push({value:shot.token,label:YuzuRanged.label(shot),color:shot.color});
  }
  const fruits = [];
  const honeys = [];
  for (const [grade,item] of Object.entries(YuzuItems.grades)) {
    const fruitCount = s.fruits[grade] || 0;
    const honeyCount = s.honey[grade] || 0;
    const protection = YuzuItems.honey[grade];
    if (fruitCount > 0) fruits.push({
      value:grade,
      label:`${item.fruit} · +${item.healing} HP · ${YuzuStamina.describeFruit(grade)} · ×${fruitCount}`,
      color:item.color
    });
    if (honeyCount > 0) honeys.push({
      value:grade,
      label:`${protection.name} · ${Math.round(protection.reduction * 100)}% · ${protection.turns} turns · ×${honeyCount}`,
      color:protection.color
    });
  }
  const visibleWeapons=weapons.filter(w=>guardianCategory===0?!/^(arrows|shurikens):/.test(w.value):guardianCategory===1?w.value.startsWith('arrows:'):guardianCategory===2?w.value.startsWith('shurikens:'):false);
  guardianTabs.querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===guardianCategory));b.style.background=i===guardianCategory?'#735638':'';});
  guardianWeaponRow.style.display=guardianCategory===3?'none':'';
  for(const id of ['guardianFruit','guardianHoney'])$(id).parentElement.style.display=guardianCategory===3?'':'none';
  fillGuardianSelect('guardianWeapon',visibleWeapons,'No usable items');
  fillGuardianSelect('guardianFruit',fruits,'No healing fruits');
  fillGuardianSelect('guardianHoney',honeys,'No protective honey');
  $('guardianAttack').disabled = !visibleWeapons.length || s.playerHP === 0;
  $('guardianHeal').disabled = !fruits.length || s.playerHP === 0 || (s.playerHP >= s.playerMaxHP && YuzuStamina.current().full);
  $('guardianProtect').disabled = !honeys.length || !!s.honeyEffect || s.playerHP === 0;
  $('dojoAttackControls').hidden = true;
  $('dojoRewards').hidden = true;
  $('dojoPending').hidden = true;
  $('dojoReplay').hidden = true;
  $('dojoKnightReplay').hidden = true;
  $('dojoEffect').hidden = true;
  $('dojoTarget').disabled = true;
  $('dojoDailyStatus').textContent = 'Sacred Guardian Trial · Active';
}
  // The selector is UI-only and never consumes a seal while browsing.
  let selectedGuardian = null;
  let sealSelector = null;
  function renderGuardianSelector(s) {
    const sealList = $('guardianSealList');
    const entries = Object.entries(YuzuGuardianSeals.seals)
      .filter(([id]) => YuzuDojoTrials.guardians[id]);
    if (!entries.length) {
      sealList.replaceChildren();
      sealSelector = null;
      selectedGuardian = null;
      return;
    }
    let index = entries.findIndex(([id]) => id === selectedGuardian);
    if (index < 0) {
      // Prefer an owned seal on first entry so a ready trial is easy to find.
      index = entries.findIndex(([id]) => (s.seals[id] || 0) > 0);
      if (index < 0) index = 0;
      selectedGuardian = entries[index][0];
    }
    if (!sealSelector) {
      const row = document.createElement('div');
      row.className = 'guardian-seal-selector';
      const prev = document.createElement('button');
      const next = document.createElement('button');
      for (const [button, label, icon, direction] of [
        [prev, 'Previous guardian', '‹', -1],
        [next, 'Next guardian', '›', 1]
      ]) {
        button.type = 'button';
        button.className = 'dojo-button guardian-seal-arrow';
        button.textContent = icon;
        button.setAttribute('aria-label', label);
        button.addEventListener('click', () => {
          const available = Object.entries(YuzuGuardianSeals.seals)
            .filter(([id]) => YuzuDojoTrials.guardians[id]);
          if (available.length < 2) return;
          const current = available.findIndex(([id]) => id === selectedGuardian);
          selectedGuardian = available[(Math.max(0, current) + direction + available.length) % available.length][0];
          renderGuardianSelector(YuzuDojoTrials.getStatus());
        });
      }
      const card = document.createElement('div');
      card.className = 'guardian-seal-selection';
      const info = document.createElement('div');
      info.className = 'guardian-seal-info';
      info.setAttribute('aria-live', 'polite');
      const position = document.createElement('small');
      position.className = 'guardian-seal-position';
      const name = document.createElement('div');
      name.className = 'guardian-seal-name';
      const details = document.createElement('div');
      const owned = document.createElement('div');
      owned.className = 'guardian-seal-count';
      const summon = document.createElement('button');
      summon.type = 'button';
      summon.className = 'dojo-button guardian-summon-button';
      summon.textContent = 'Summon';
      info.append(position, name, details, owned);
      card.append(info, summon);
      row.append(prev, card, next);
      sealList.replaceChildren(row);
      sealSelector = {prev, next, position, name, details, owned, summon};
    }
    const [dungeon, seal] = entries[index];
    const guardian = YuzuDojoTrials.guardians[dungeon];
    const count = s.seals[dungeon] || 0;
    sealSelector.position.textContent = (index + 1) + ' / ' + entries.length;
    sealSelector.name.textContent = seal.name;
    sealSelector.details.textContent = guardian.name + ' · ' + guardian.hp + ' HP';
    sealSelector.owned.textContent = 'Owned: ' + count;
    sealSelector.summon.dataset.dungeon = dungeon;
    sealSelector.summon.disabled = count < 1 || !!s.active || s.playerHP < 1;
    sealSelector.prev.disabled = sealSelector.next.disabled = entries.length < 2 || !!s.active;
  }

  function renderGuardianPanels() {
  const s = YuzuDojoTrials.getStatus();
  $('guardianSealPanel').hidden = !!s.active;
  renderGuardianSelector(s);
  $('guardianChestPanel').hidden = !s.pendingCount || !!s.active;
  $('guardianChestCount').textContent = `${s.pendingCount} item(s) awaiting collection.`;
  $('guardianClaim').disabled = !s.pendingCount || !!s.active;
  const chestItems = $('guardianChestItems');
  chestItems.replaceChildren();
  const types = {
    weapons:'🗡️',
    fruits:'🍋',
    mushrooms:'🍄',
    honey:'🍯', arrows:'➶', shurikens:'✦'
  };
  for (const [type, icon] of Object.entries(types)) {
    for (const [grade, count] of Object.entries(s.rewardChest[type])) {
      if (!count) continue;
      const item = YuzuItems.grades[grade];
      const name = type === 'weapons' ? item.weapon
        : type === 'fruits' ? item.fruit
        : type === 'mushrooms' ? YuzuItems.mushrooms[grade].name
        : type === 'honey' ? YuzuItems.honey[grade].name : YuzuRanged.ammo(type,grade).name;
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
    if (YuzuWeaponMerge.sync()) selectedWeapon = "-1";
    const s = YuzuDojo.getStatus();
    const defeated = s.hp === 0;
    $('dojoHealthFill').style.width = `${s.hp}%`;
    $('dojoHealthText').textContent = `${s.hp} / ${YuzuDojo.MAX_HP} HP`;
    YuzuStamina.mount('dojoHealthFill');
    YuzuCombatFeedback.mount('dojoHealthFill',s.active,null);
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
    for(const drop of YuzuRanged.lootRows(s.lastRangedRewards)){
      const item=document.createElement('div');item.className='dojo-reward';
      const icon=document.createElement('span');icon.textContent=YuzuRanged.ammo(drop.type,drop.grade).icon;
      const name=document.createElement('strong');name.textContent=YuzuRanged.ammo(drop.type,drop.grade).name+' ×'+drop.count;
      item.append(icon,name);rewards.appendChild(item);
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
    YuzuWeaponMerge.entries(s.weapons).forEach(({weapon,index,count}) => {
      const grade = YuzuItems.grades[weapon.grade];
      if (!grade || weapon.uses < 1) return;
      const option = document.createElement('option');
      option.value = String(index);
      const effect = YuzuEnchantments.describe(YuzuEnchantments.fromWeapon(weapon));
      option.textContent = `${grade.weapon}${YuzuWeaponMerge.suffix(count)} — ${YuzuEnchantments.weaponDamage(weapon)} damage${effect ? ' · ' + effect.label : ''}`;
      weaponSelect.appendChild(option);
    });
    for(const shot of YuzuRanged.currentOptions()){
      const option=document.createElement('option');option.value=shot.token;
      option.textContent=YuzuRanged.label(shot)+' (consumes ammunition)';
      weaponSelect.appendChild(option);
    }
    if (![...weaponSelect.options].some(o => o.value === selectedWeapon)) selectedWeapon = '-1';
        weaponSelect.value = selectedWeapon;
    renderGuardianPanels();
    renderGuardianCombat(YuzuDojoTrials.getStatus());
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
    if (YuzuDojoTrials.getStatus().active) return;
    const s = YuzuDojo.getStatus();
    if (s.firstVictory && !s.storySeen) showStory(true);
    else if (s.knightUnlocked && !s.knightSeen) showStory(true, 'knight');
  }
  let summonPending = false;
  async function summonGuardian(dungeon) {
    if (summonPending) return;
    const guardian = YuzuDojoTrials.guardians[dungeon];
    const seal = YuzuGuardianSeals.seals[dungeon];
    if (!guardian || !seal) return;
    summonPending = true;
    try {
      const confirmed = await YuzuDevilConfirm.ask(
        `Summon ${guardian.name}?\n\nThis will consume one ${seal.name}.\nWeapons will lose durability during combat.\nThe seal will not be refunded if you lose.`,
        { title: 'Sacred Guardian Trial', accept: 'Summon' }
      );
      if (!confirmed) return;
      const error = YuzuDojoTrials.start(dungeon);
      $('dojoMessage').textContent = error || `✨ ${guardian.name} has been summoned! Prepare for battle.`;
      render();
    } catch (error) {
      console.error(error);
      $('dojoMessage').textContent = 'Guardian could not be summoned.';
    } finally {
      summonPending = false;
    }
  }
function guardianAction(action) {
  try {
    const s = YuzuDojoTrials.getStatus();
    if (!s.active) { render(); return; }
    let message;
    if (action === 'attack') {
      const value = $('guardianWeapon').value;
      if (value === '') return;
      message = YuzuCombatFeedback.perform(()=>YuzuDojoTrials.attack(YuzuRanged.selection(value)), "attack");
    } else if (action === 'heal') {
      const grade = $('guardianFruit').value;
      if (!grade) return;
      message = YuzuCombatFeedback.perform(()=>YuzuDojoTrials.heal(grade));
    } else if (action === 'honey') {
      const grade = $('guardianHoney').value;
      if (!grade) return;
      message = YuzuCombatFeedback.perform(()=>YuzuDojoTrials.useHoney(grade));
    } else return;
    $('dojoMessage').textContent = message;
    render();
  } catch (error) {
    console.error(error);
    $('dojoMessage').textContent = 'Guardian action could not be completed.';
  }
}
  function strike() {
  if (YuzuDojoTrials.getStatus().active) return;
  const s = YuzuDojo.getStatus();
    if (s.hp === 0) { render(); return; }
    try {
      const result = YuzuCombatFeedback.perform(()=>YuzuDojo.attack(YuzuRanged.selection(selectedWeapon)), "attack");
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
    $('guardianSealList').addEventListener('click', event => {
    const button = event.target.closest('button[data-dungeon]');
    if (!button || button.disabled) return;
    summonGuardian(Number(button.dataset.dungeon));
  });
  $('guardianAttack').addEventListener('click', () => guardianAction('attack'));
$('guardianHeal').addEventListener('click', () => guardianAction('heal'));
$('guardianProtect').addEventListener('click', () => guardianAction('honey'));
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
    if (YuzuDojoTrials.getStatus().active) return;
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
      if (!YuzuDojoTrials.getStatus().active) {
        $('dojoMessage').textContent = 'A new day has begun. Training is available again.';
      }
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
