(() => {
  'use strict';
  const KEY = 'yuzuyuGardenJournal';
  const $ = id => document.getElementById(id);
  const status = $('workshopStatus');
  // Reuse the parent game's sound settings and preloaded audio.
  window.YuzuGameSFX = {
    play(name) {
      if (window.parent !== window && ['page', 'hammer'].includes(name)) {
        window.parent.postMessage({ type: 'blacksmithSFX', name }, location.origin);
      }
    }
  };
  function readJournal() {
    const data = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error('Garden Journal unavailable. Enter through the Sacred Garden.');
    }
    return data;
  }
  function playerName() {
    try {
      const profile = JSON.parse(localStorage.getItem('yuzuyuMainMenuProfile') || '{}');
      return (typeof profile?.name === 'string' && profile.name.trim()) ||
        sessionStorage.getItem('yuzuyuPlayerName') || 'Traveler';
    } catch (_) { return 'Traveler'; }
  }
  const game = {
    get journalData() { return readJournal(); },
    set journalData(_) { /* workshop has already committed the journal */ }
  };
  const renderWorkshop = createWorkshop(game, KEY, refresh);
  let ready = false;
  const giftButton = $('dailyBlacksmithGift');
  const giftStatus = $('blacksmithGiftStatus');
  function localDay(date = new Date()) {
    const pad = n => String(n).padStart(2, '0');
    return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
  }
  function giftState(journal, today = localDay()) {
    if (journal.blacksmithIntroSeen !== true) return 'intro';
    const last = journal.blacksmithGiftDate;
    if (typeof last === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(last) && last >= today) return 'claimed';
    if (!Array.isArray(journal.weapons)) return 'unavailable';
    if (journal.weapons.length >= YuzuItems.inventoryCaps.weapons) return 'full';
    return 'available';
  }
  function refreshGift() {
    let state = 'unavailable';
    if (ready) {
      try { state = giftState(readJournal()); } catch (_) {}
    }
    giftButton.disabled = state !== 'available';
    giftButton.textContent = state === 'claimed' ? '✓ Daily Sword claimed' : '🗡 Daily Sword';
    giftStatus.textContent = ({
      intro: 'Finish the introduction to receive your daily gift.',
      claimed: 'Come back tomorrow for another sword.',
      full: 'Weapon inventory is full. Make room to claim your gift.',
      available: 'One free random sword each day.',
      unavailable: 'Daily gift unavailable.'
    })[state];
  }
  function claimGift() {
    if (!ready || $('duckStoryDialog').open) return;
    try {
      const current = readJournal();
      const today = localDay();
      if (giftState(current, today) !== 'available') { refreshGift(); return; }
      // The same grade distribution used by 4×4 puzzle rewards.
      const grade = YuzuItems.rollGrade(4);
      const item = YuzuItems.grades[grade];
      if (!item) throw new Error('Invalid gift grade');
      const updated = {
        ...current,
        blacksmithGiftDate: today,
        weapons: [...current.weapons, { grade, uses: item.uses }]
      };
      const bonus=YuzuRanged.roll(updated,'shurikens',0.25,4);
      const bonusText=bonus?.count?' · '+YuzuRanged.rewardLabel(bonus):'';
      // Persist weapon and daily claim together, before showing the story.
      localStorage.setItem(KEY, JSON.stringify(updated));
      refresh();
      giftStatus.textContent = item.weapon + bonusText + ' received! Come back tomorrow.';
      YuzuDuckStoryUI.open({
        title: 'A Father’s Request',
        assetPath: 'assets/blacksmith/',
        scenes: [{ image: 'forge.webp', dialogue: [
          ['Blacksmith', 'Bring my daughter here every day. I want to check on her.\n\n🗡 ' + item.weapon + bonusText + ' obtained!']
        ] }]
      });
    } catch (error) {
      console.error('Blacksmith daily gift:', error);
      giftStatus.textContent = 'Could not save your gift. Please try again.';
    }
  }
  giftButton.addEventListener('click', claimGift);
  const pearlButton = $('blackPearlQuest');
  const pearlStatus = $('blackPearlStatus');
  const infusionPanel = $('blackPearlInfusion');
  const infusionSelect = $('blackPearlWeapon');
  const infusionButton = $('infuseBlackPearl');
  const infusionStatus = $('blackPearlInfusionStatus');
  let infusionWeapons = [];
  function refreshPearl() {
    let q, journal;
    try {
      journal=readJournal();
      if(ready && journal.blacksmithIntroSeen===true) q=YuzuBlackPearl.status(journal);
    } catch (_) {}
    const visible=!!q?.unlocked;
    pearlButton.hidden=!visible;
    pearlButton.style.display=visible?'':'none';
    pearlStatus.hidden=!visible;
    infusionPanel.hidden=!q?.completed;
    if(!visible) return;
    pearlButton.textContent=q.completed?'A Father’s Wish — Replay':q.owned?'Give Black Pearl':q.started?'The Black Pearl':'Talk to the Blacksmith';
    pearlStatus.textContent=q.completed?'His debt is settled. Bring more pearls to strengthen your weapons.':q.owned?'You found a Black Pearl. Will you help him?':q.started?'Search a purified dungeon for a Black Pearl (1% per checkpoint).':'He seems troubled. Ask him what happened.';
    if(q.completed) {
      const prior=infusionSelect.value;
      infusionWeapons=YuzuBlackPearl.eligibleWeapons(journal);
      infusionSelect.replaceChildren();
      for(const w of infusionWeapons) {
        const option=document.createElement('option');
        option.value=String(w.index);
        option.textContent=w.name+' · '+w.damage+' → '+(w.damage*2)+' DMG · '+w.uses+'/'+w.maxUses+' uses';
        infusionSelect.appendChild(option);
      }
      if(infusionWeapons.some(w=>String(w.index)===prior)) infusionSelect.value=prior;
      else if(infusionWeapons.length) infusionSelect.value=String(infusionWeapons[0].index);
      infusionSelect.disabled=!q.owned||!infusionWeapons.length;
      infusionButton.disabled=infusionSelect.disabled;
      infusionStatus.textContent=!q.owned?'Bring another Black Pearl.':!infusionWeapons.length?'No eligible uncoated weapons.':'Consumes one pearl. The selected weapon keeps its remaining durability.';
    }
  }
  infusionButton.addEventListener('click',()=>{
    if(!ready||$('duckStoryDialog').open) return;
    const selection=infusionWeapons.find(w=>String(w.index)===infusionSelect.value);
    if(!selection) return;
    if(!window.confirm('Infuse '+selection.name+'? Damage '+selection.damage+' → '+(selection.damage*2)+'. One Black Pearl will be consumed.')) return;
    const result=YuzuBlackPearl.commit('infuse',selection);
    refresh();
    if(!result.success) {infusionStatus.textContent=result.message;return;}
    window.YuzuGameSFX.play('hammer');
    infusionStatus.textContent=result.weaponName+' infused! '+result.damage+' DMG · '+result.uses+' uses.';
    YuzuDuckStoryUI.open(YuzuBlacksmithStory.infusion(playerName(),result));
  });
  pearlButton.addEventListener('click',()=>{
    if(!ready||$('duckStoryDialog').open) return;
    try {
      const q=YuzuBlackPearl.status(readJournal());
      if(!q.unlocked) return;
      if(q.completed) {YuzuDuckStoryUI.open(YuzuBlacksmithStory.pearlEnding(playerName()));return;}
      if(!q.started) {
        YuzuDuckStoryUI.open(YuzuBlacksmithStory.debt(playerName()),()=>{
          const result=YuzuBlackPearl.commit('start');
          refresh();
          if(!result.success) pearlStatus.textContent=result.message;
        });
        return;
      }
      if(!q.owned) {YuzuDuckStoryUI.open(YuzuBlacksmithStory.debt(playerName()));return;}
      if(!window.confirm('Give your Black Pearl to the blacksmith? He can finally settle his debt.')) return;
      const result=YuzuBlackPearl.commit('blacksmith');
      refresh();
      if(!result.success) {pearlStatus.textContent=result.message;return;}
      YuzuDuckStoryUI.open(YuzuBlacksmithStory.pearlEnding(playerName()));
    } catch(error) {
      console.error('Black Pearl story:',error);
      pearlStatus.textContent='Could not open the story. Please try again.';
    }
  });

  function refresh() {
    try {
      renderWorkshop();
      ready = true;
    } catch (error) {
      ready = false;
      $('workshopRecipes').replaceChildren();
      status.textContent = 'Could not load the workshop. Return to the Garden and try again.';
      console.error('Blacksmith workshop:', error);
    }
    $('repairWeapons').disabled = !ready;
    refreshGift();
    refreshPearl();
  }
  function completeIntro() {
    try {
      const current = readJournal();
      localStorage.setItem(KEY, JSON.stringify({ ...current, blacksmithIntroSeen: true }));
      refresh();
    } catch (error) {
      status.textContent = 'Could not save your first visit. Reload and try again.';
    }
  }
  $('repairWeapons').addEventListener('click', () => {
    if (ready) YuzuDuckStoryUI.open(YuzuBlacksmithStory.repair());
  });
  window.addEventListener('storage', event => {
    if (event.storageArea === localStorage && event.key === KEY) refresh();
  });
  window.addEventListener('focus', () => {refreshGift();refreshPearl();});
  setInterval(refreshGift, 60000);
  refresh();
  if (ready && readJournal().blacksmithIntroSeen !== true) {
    YuzuDuckStoryUI.open(YuzuBlacksmithStory.introduction(playerName()), completeIntro);
  }
})();
