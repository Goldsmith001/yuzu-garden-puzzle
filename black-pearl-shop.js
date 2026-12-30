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
      const signature=[q.unlocked,q.completed,q.owned,q.stolen].join(':');
      if(signature===lastState) return;
      lastState=signature;
      card.hidden=!q.unlocked;
      card.style.display=q.unlocked?'':'none';
      button.hidden=!q.owned;
      button.style.display=q.owned?'':'none';
      text.textContent=q.owned
        ? (q.stolen?'Akuma: Another Black Pearl? Surely you trust me this time?':'Akuma: Is that a Black Pearl? How lovely! Let me take a closer look…')
        : q.completed
          ? 'Akuma: So the old blacksmith finally settled his debt. A pity… he was such a loyal customer.'
          : 'Akuma: That old blacksmith was one of my best customers. Black Pearls are particularly valuable to my kind.';

    } catch(error) {
      lastState='';
      card.hidden=true;
      card.style.display='none';
    }
  }
  button.addEventListener('click',async()=>{
    const q=YuzuBlackPearl.status(JSON.parse(localStorage.getItem(KEY)||'{}')||{});
    if(!await YuzuDevilConfirm.ask(q.stolen?'Akuma already stole one pearl. Show her this one anyway?':'Let Akuma take a closer look at your Black Pearl?',{title:"The Black Pearl",accept:"Show Pearl"})) return;
    const result=YuzuBlackPearl.commit('akuma');
    status.textContent=result.success
      ? (result.firstTheft?'Akuma snatches the pearl! “Payment? Oh, darling. You really should know better by now!”':'Akuma: Thank you for the gift, darling. The pearl is gone!')
      : result.message;
    refresh();
    if(result.success) window.dispatchEvent(new StorageEvent('storage',{key:KEY,newValue:JSON.stringify(result.journal),storageArea:localStorage,url:location.href}));
  });
  window.addEventListener('storage',e=>{if(e.key===KEY) refresh();});
  window.addEventListener('focus',refresh);
  // Wager updates usually take place in the same frame; storage events alone would not detect them.
  setInterval(refresh,1000);
  refresh();
})();
