// The Black Pearl — one held at a time; ongoing weapon infusion after the debt.
const YuzuBlackPearl = (() => {
  'use strict';
  const KEY='yuzuyuGardenJournal';
  const REQUIRED_SPINS=20;
  const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  function normalize(saved) {
    const completed=saved?.completed===true;
    const started=completed||saved?.started===true;
    return {started,owned:started&&saved?.owned===true,completed,stolen:saved?.stolen===true};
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
  function eligibleWeapons(journal) {
    if(!Array.isArray(journal?.weapons)) return [];
    return journal.weapons.flatMap((w,index)=>{
      const grade=YuzuItems.grades[w?.grade];
      if(!grade||!Number.isSafeInteger(w.uses)||w.uses<1||w.uses>grade.uses||YuzuEnchantments.fromWeapon(w)) return [];
      return [{index,grade:w.grade,uses:w.uses,name:grade.weapon,damage:grade.damage,maxUses:grade.uses}];
    });
  }
  function prepare(journal,action,selection) {
    const state=status(journal);
    const fail=message=>({success:false,message});
    if (action==='start') {
      if(!state.unlocked||journal.blacksmithIntroSeen!==true) return fail('The story is not available yet.');
      if(state.started) return fail('The quest has already begun.');
      return {success:true,journal:withState(journal,{...state,started:true})};
    }
    if(!state.started||!state.owned) return fail('You do not have a Black Pearl to offer.');
    if(action==='blacksmith') {
      if(journal.blacksmithIntroSeen!==true) return fail('Meet the blacksmith first.');
      if(state.completed) return fail('His debt has already been settled.');
      return {success:true,journal:withState(journal,{...state,owned:false,completed:true})};
    }
    if(action==='akuma') {
      return {success:true,firstTheft:!state.stolen,journal:withState(journal,{...state,owned:false,stolen:true})};
    }
    if(action==='infuse') {
      if(!state.completed||journal.blacksmithIntroSeen!==true) return fail('Settle the blacksmith’s debt first.');
      const weapon=eligibleWeapons(journal).find(w=>w.index===selection?.index&&w.grade===selection?.grade&&w.uses===selection?.uses);
      if(!weapon) return fail('Choose an uncoated, usable weapon. Your pearl is safe.');
      const updated=withState(journal,{...state,owned:false});
      updated.weapons=[...journal.weapons];
      updated.weapons[weapon.index]={...journal.weapons[weapon.index],coating:{type:'blackPearl'}};
      return {success:true,journal:updated,weaponName:weapon.name,damage:weapon.damage*2,uses:weapon.uses};
    }
    return fail('Unknown action.');
  }
  function commit(action,selection) {
    try {
      if(typeof YuzuDevilShop!=='undefined'&&!YuzuDevilShop.recoverTransaction()) throw Error('Pending shop transaction.');
      const journal=JSON.parse(localStorage.getItem(KEY));
      if(!journal||typeof journal!=='object'||Array.isArray(journal)) throw Error('Journal unavailable.');
      const result=prepare(journal,action,selection);
      if(result.success) localStorage.setItem(KEY,JSON.stringify(result.journal));
      return result;
    } catch(error) {
      console.error('Black Pearl:',error);
      return {success:false,message:'Could not save your progress. Please try again.'};
    }
  }
  return {REQUIRED_SPINS,normalize,status,eligibleWeapons,prepare,commit};
})();
