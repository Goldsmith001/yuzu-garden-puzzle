// Fish King: original blessing and permanent daily royal tribute.
(() => {
  'use strict';
  const KEY = 'yuzuyuGardenJournal', REQUIRED = 30;
  const engine = YuzuPondFishing;
  const $ = id => document.getElementById(id);
  const scene = $('offeringArea'), form = $('offerForm'), select = $('fishSpecies');
  const quantity = $('fishQuantity'), status = $('offeringStatus');
  const dialog = $('kingStory');
  let busy = false, page = 0, audienceOpened = false;
  const tribute = YuzuFishKingTribute;
  const tributeArea = $('tributeArea'), tributeForm = $('tributeForm'), tributeFish = $('tributeFish');
  const tributeStatus = $('tributeStatus');
  const quality = {
    common:'Common–Uncommon', uncommon:'Common–Rare', rare:'Uncommon–Epic',
    epic:'Rare–Legendary', legendary:'Epic–Legendary'
  };
  function showQuality() {
    const f = engine.fish[tributeFish.value];
    $('tributeQuality').textContent = f ? 'Possible reward quality: ' + quality[f.grade] : '';
  }
  function renderTribute(j) {
    tributeArea.hidden = false;
    $('altarSpeaker').textContent = 'Fish King';
    $('altarDialogue').textContent = 'You again? Excellent! I was beginning to feel hungry. Bring me a worthy tribute, and I shall reward your generosity.';
    document.querySelector('.king-scene').classList.add('royal-audience');
    const ready = tribute.available(j);
    tributeForm.hidden = !ready;
    const rewards = $('tributeRewards');
    rewards.replaceChildren();
    rewards.hidden = true;
    if (!ready) {
      tributeStatus.textContent = 'Your tribute is accepted. Return after midnight for another royal audience.';
      for (const name of Array.isArray(j.fishKingTributeRewards) ? j.fishKingTributeRewards.slice(0,3) : []) {
        if(typeof name !== 'string') continue;
        const li = document.createElement('li');
        li.textContent = name;
        rewards.appendChild(li);
      }
      rewards.hidden = !rewards.children.length;
      return;
    }
    const inv = engine.normalize(j.pondFishing);
    const old = tributeFish.value;
    tributeFish.replaceChildren();
    for(const [id,f] of Object.entries(engine.fish)){
      if(!inv.counts[id])continue;
      const option=document.createElement('option');
      option.value=id;
      option.textContent=f.name+' · '+f.grade+' · ×'+inv.counts[id];
      tributeFish.appendChild(option);
    }
    if(inv.counts[old]>0)tributeFish.value=old;
    if(!tributeFish.options.length){
      const option=document.createElement('option');
      option.value='';
      option.textContent='No fish in basket';
      tributeFish.appendChild(option);
    }
    tributeFish.disabled=busy||!tributeFish.value;
    $('tributeButton').disabled=busy||!tributeFish.value;
    tributeStatus.textContent=tributeFish.value?'One tribute per day.':'Catch fish at the restored pond first.';
    showQuality();
  }

  const pages = [
    { title:'The Royal Audience', speaker:'Narrator', text:'The water begins to ripple. A magnificent golden koi rises from the depths, wearing a tiny royal crown.' },
    { title:'The Royal Audience', speaker:'Fish King', text:'Ah! At last, someone who understands the proper etiquette of a royal audience.\n\nYour tribute has been accepted.' },
    { title:'The Royal Audience', speaker:'Koharu', text:'Wait... are those fish not your subjects?!' },
    { title:'The Royal Audience', speaker:'Fish King', text:'...I never said I was a good king.' },
    { title:'The Sacred Bubble', speaker:'Koharu', text:'Your Majesty, we need your help. The Rotten One fills the dungeon with poisonous mist. Even Yuzuyu cannot protect us for long.' },
    { title:'The Sacred Bubble', speaker:'Fish King', text:'Ah, the Fourth Calamity. Very well, {playerName}.\n\nI grant you the Sacred Bubble. It will keep the poisoned air from reaching you. But do not mistake it for armor against the beast itself.' },
    { title:'The Sacred Bubble', speaker:'Koharu', text:'Thank you, Your Majesty! Come on, {playerName}. We can finally return to the Putrid Abyss.\n\n🫧 Sacred Bubble obtained!' }
  ];

  function read() {
    const j = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('Invalid save.');
    return j;
  }
  function save(j) { localStorage.setItem(KEY, JSON.stringify(j)); }
  function eligible(j) {
    return j.dungeon4GateUnlocked === true && j.rottenOneIntroSeen === true &&
      j.fishKingQuestUnlocked === true && engine.unlocked(j);
  }
  function offered(j) {
    return Number.isSafeInteger(j.fishKingOffered) ? Math.min(REQUIRED, Math.max(0,j.fishKingOffered)) : 0;
  }
  function playerName() {
    try { return (sessionStorage.getItem('yuzuyuPlayerName') || '').trim() || 'my friend'; }
    catch { return 'my friend'; }
  }
  function renderPage() {
    const p = pages[page];
    $('kingChapter').textContent = p.title;
    $('kingSpeaker').textContent = p.speaker;
    $('kingText').textContent = p.text.replace(/\{playerName\}/g, () => playerName());
    $('kingNext').textContent = page === pages.length - 1 ? 'Finish' : 'Continue';
    $('kingError').hidden = true;
  }
  function openAudience() {
    const j = read();
    if (!eligible(j) || j.sacredBubble === true || offered(j) !== REQUIRED || dialog.open) return;
    page = 0;
    renderPage();
    dialog.showModal();
    audienceOpened = true;
  }
  function updateQuantity(j = read(), reset = false) {
    const inv = engine.normalize(j.pondFishing);
    const available = inv.counts[select.value] || 0;
    const max = Math.min(REQUIRED - offered(j), available);
    quantity.max = String(Math.max(1,max));
    if (reset) quantity.value = '1';
    else quantity.value = String(Math.min(Math.max(1, Number(quantity.value) || 1), Math.max(1,max)));
    quantity.disabled = max < 1 || busy;
    $('offerFish').disabled = max < 1 || busy;
  }
  function refresh() {
    try {
      const j = read();
      tributeArea.hidden = true;
      $('altarSpeaker').textContent = 'Koharu';
      document.querySelector('.king-scene').classList.remove('royal-audience');
      if (!eligible(j)) {
        scene.hidden = true;
        $('altarDialogue').textContent = 'The altar remains silent. Return after discovering the poisoned gate and restoring the pond.';
        return;
      }
      if (j.sacredBubble === true) {
        scene.hidden = true;
        renderTribute(j);
        return;
      }
      scene.hidden = false;
      const n = offered(j);
      $('offeringCount').textContent = n + ' / ' + REQUIRED;
      $('offeringProgress').value = n;
      form.hidden = n === REQUIRED;
      $('meetFishKing').hidden = n !== REQUIRED;
      $('altarDialogue').textContent = n === REQUIRED
        ? 'The offering is complete! The water is beginning to move.'
        : 'To summon the Fish King, we must offer thirty fish. Any species will do.';
      if (n === REQUIRED) {
        if (!audienceOpened && !dialog.open && !busy) openAudience();
        return;
      }
      const inv = engine.normalize(j.pondFishing);
      const old = select.value;
      select.replaceChildren();
      for (const [id, fish] of Object.entries(engine.fish)) {
        if (inv.counts[id] < 1) continue;
        const option = document.createElement('option');
        option.value = id;
        option.textContent = fish.name + ' · ×' + inv.counts[id];
        select.appendChild(option);
      }
      if (inv.counts[old] > 0) select.value = old;
      if (!select.options.length) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = 'No fish in basket';
        select.appendChild(option);
      }
      select.disabled = !select.value || busy;
      updateQuantity(j);
    } catch (error) {
      console.error('Fish King:', error);
      scene.hidden = true;
      tributeArea.hidden = true;
      $('altarDialogue').textContent = 'Could not load your offering. Please reload and try again.';
    }
  }

  // Shared lock name also used by the fishing UI.
  function locked(action) {
    return navigator.locks?.request ? navigator.locks.request('yuzuyu-pond-fishing', action) : action();
  }
  function offer(id, amount) {
    const j = read();
    if (!eligible(j) || j.sacredBubble === true) throw new Error('The altar is not available.');
    const n = offered(j), inv = engine.normalize(j.pondFishing);
    if (!Object.hasOwn(engine.fish,id) || !Number.isSafeInteger(amount) ||
        amount < 1 || amount > REQUIRED-n || amount > (inv.counts[id] || 0)) {
      throw new Error('Choose a valid fish quantity.');
    }
    inv.counts[id] -= amount;
    // Keep discoveries, catch dates, bottle and fish story state intact.
    j.pondFishing = {...j.pondFishing, ...inv};
    j.fishKingOffered = n + amount;
    save(j);
    return amount;
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    const id = select.value, amount = Number(quantity.value);
    busy = true;
    select.disabled = quantity.disabled = $('offerFish').disabled = true;
    let message;
    try {
      const donated = await locked(() => offer(id,amount));
      message = 'Offered ' + donated + ' fish.';
      quantity.value = '1';
    } catch (error) {
      console.error('Fish offering:', error);
      message = error.message || 'Could not save your offering.';
    } finally {
      busy = false;
      refresh();
      status.textContent = message;
    }
  });
  select.addEventListener('change', () => updateQuantity(read(),true));
  tributeFish.addEventListener('change',showQuality);
  tributeForm.addEventListener('submit',async e=>{
    e.preventDefault();
    if(busy)return;
    const id=tributeFish.value;
    busy=true;
    tributeFish.disabled=$('tributeButton').disabled=true;
    let message='';
    try{
      const result=await locked(()=>{
        const r=tribute.exchange(read(),id);
        if(r.ok)save(r.journal);
        return r;
      });
      if(!result.ok)message=result.message;
    }catch(error){
      console.error('Daily tribute:',error);
      message='Could not save your tribute. Please try again.';
    }finally{
      busy=false;
      refresh();
      if(message)tributeStatus.textContent=message;
    }
  });

  $('meetFishKing').addEventListener('click', openAudience);
  async function finish() {
    if (busy) return;
    busy = true;
    $('kingNext').disabled = $('kingSkip').disabled = true;
    try {
      await locked(() => {
        const j = read();
        if (!eligible(j) || offered(j) !== REQUIRED) throw new Error('The offering is not complete.');
        if (j.sacredBubble !== true) { j.sacredBubble = true; save(j); }
      });
      dialog.close();
    } catch (error) {
      console.error('Sacred Bubble:', error);
      $('kingError').textContent = 'Could not save the blessing. Please try again.';
      $('kingError').hidden = false;
    } finally {
      busy = false;
      $('kingNext').disabled = $('kingSkip').disabled = false;
      refresh();
    }
  }
  $('kingNext').addEventListener('click', () => {
    if (busy) return;
    if (page === pages.length-1) finish();
    else { page++; renderPage(); }
  });
  $('kingSkip').addEventListener('click', finish);
  dialog.addEventListener('cancel', e => e.preventDefault());
  window.addEventListener('storage', e => {
    if ((e.key === KEY || e.key === null) && !busy) refresh();
  });
  window.addEventListener('pageshow', () => { if (!busy) refresh(); });
  let day = engine.localDay();
  setInterval(() => { const today=engine.localDay(); if(!busy && today!==day){day=today;refresh();} }, 15000);
  refresh();
})();
