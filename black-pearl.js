// The Black Pearl — a one-item quest, saved inside the existing Devil Shop state.
const YuzuBlackPearl = (() => {
  'use strict';
  const KEY='yuzuyuGardenJournal';
  const REQUIRED_SPINS=20, AKUMA_PRICE=5000;
  const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  function normalize(saved) {
    const completed=saved?.completed===true;
    return {started:completed||saved?.started===true,owned:!completed&&saved?.started===true&&saved?.owned===true,completed};
  }
  function status(journal) {
    const stats=journal?.devilShop?.wagerStats;
    const spins=Math.min(Number.MAX_SAFE_INTEGER,count(stats?.wins)+count(stats?.draws)+count(stats?.losses));
    const state=normalize(journal?.devilShop?.blackPearlQuest);
    return {...state,spins,unlocked:state.started||spins>=REQUIRED_SPINS};
  }
  function withState(journal,state) {
    return {...journal,devilShop:{...journal.devilShop,blackPearlQuest:normalize(state)}};
  }
  function prepare(journal,action) {
    const state=status(journal);
    const fail=message=>({success:false,message});
    if (action==='start') {
      if(!state.unlocked||journal.blacksmithIntroSeen!==true) return fail('The story is not available yet.');
      if(state.started) return fail('The quest has already begun.');
      return {success:true,journal:withState(journal,{started:true})};
    }
    if(!state.started||state.completed||!state.owned) return fail('You do not have a Black Pearl to offer.');
    if(action==='blacksmith') {
      if(journal.blacksmithIntroSeen!==true) return fail('Meet the blacksmith first.');
      return {success:true,journal:withState(journal,{started:true,completed:true})};
    }
    if(action==='akuma') {
      const current=count(journal.sacredCrystals);
      if(current>Number.MAX_SAFE_INTEGER-AKUMA_PRICE) return fail('Crystal balance is full.');
      return {success:true,journal:{...withState(journal,{started:true}),sacredCrystals:current+AKUMA_PRICE}};
    }
    return fail('Unknown action.');
  }
  function commit(action) {
    try {
      if(typeof YuzuDevilShop!=='undefined'&&!YuzuDevilShop.recoverTransaction()) throw Error('Pending shop transaction.');
      const journal=JSON.parse(localStorage.getItem(KEY));
      if(!journal||typeof journal!=='object'||Array.isArray(journal)) throw Error('Journal unavailable.');
      const result=prepare(journal,action);
      if(result.success) localStorage.setItem(KEY,JSON.stringify(result.journal));
      return result;
    } catch(error) {
      console.error('Black Pearl:',error);
      return {success:false,message:'Could not save your progress. Please try again.'};
    }
  }
  return {REQUIRED_SPINS,AKUMA_PRICE,normalize,status,prepare,commit};
})();
