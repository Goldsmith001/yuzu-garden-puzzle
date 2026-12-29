(() => {
  'use strict';
  const KEY='yuzuyuGardenJournal';
  const $=id=>document.getElementById(id);
  const card=$('blackPearlOffer'), text=$('blackPearlOfferText'), button=$('sellBlackPearl'), status=$('blackPearlOfferStatus');
  let lastState='';
  function refresh() {
    try {
      const journal=JSON.parse(localStorage.getItem(KEY)||'{}')||{};
      const q=YuzuBlackPearl.status(journal);
      const signature=[q.unlocked,q.completed,q.owned].join(':');
      if(signature===lastState) return;
      lastState=signature;
      card.hidden=!q.unlocked;
      card.style.display=q.unlocked?'':'none';
      button.hidden=!q.owned;
      button.style.display=q.owned?'':'none';
      text.textContent=q.completed
        ? 'Akuma: So the old blacksmith finally settled his debt. A pity… he was such a loyal customer.'
        : q.owned
          ? 'Akuma: Is that a Black Pearl? How lovely! I’ll give you 5,000 crystals for it. Surely that old man can wait a little longer?'
          : 'Akuma: That old blacksmith was one of my best customers. Black Pearls are particularly valuable to my kind.';
    } catch(error) {
      lastState='';
      card.hidden=true;
      card.style.display='none';
    }
  }
  button.addEventListener('click',()=>{
    if(!window.confirm('Give Akuma the Black Pearl for 5,000 Sacred Crystals? You will need to find another pearl to settle the blacksmith’s debt.')) return;
    const result=YuzuBlackPearl.commit('akuma');
    status.textContent=result.success?'Akuma: A delightful bargain! +5,000 Sacred Crystals.':result.message;
    refresh();
    if(result.success) window.dispatchEvent(new StorageEvent('storage',{key:KEY,newValue:JSON.stringify(result.journal),storageArea:localStorage,url:location.href}));
  });
  window.addEventListener('storage',e=>{if(e.key===KEY) refresh();});
  window.addEventListener('focus',refresh);
  // Wager updates usually take place in the same frame; storage events alone would not detect them.
  setInterval(refresh,1000);
  refresh();
})();
