// The Rotten One — independent Dungeon IV combat; Dungeons I–III unchanged.
const YuzuRottenOneBattle = (() => {
  'use strict';
  const KEY = 'yuzuyuGardenJournal';
  const MAX = 4000, PLAYER_MAX = 100;
  const read = () => {
    const j = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('Invalid garden journal.');
    return j;
  };
  const save = j => localStorage.setItem(KEY, JSON.stringify(j));
  const count = v => Number.isSafeInteger(v) && v > 0 ? v : 0;
  function canEnter() {
    const j = read();
    return YuzuTree.getProgress().level >= 4 &&
      j.dungeon4GateUnlocked === true && j.rottenOneIntroSeen === true &&
      j.fishKingQuestUnlocked === true && j.sacredBubble === true &&
      YuzuExploration.getStatus(4).complete;
  }
  function state() {
    const j = read();
    j.rottenOneHP = Number.isSafeInteger(j.rottenOneHP) ? Math.min(MAX,Math.max(0,j.rottenOneHP)) : MAX;
    j.playerHP = Number.isSafeInteger(j.playerHP) ? Math.min(PLAYER_MAX,Math.max(0,j.playerHP)) : PLAYER_MAX;
    j.rottenOneTurns = Number.isSafeInteger(j.rottenOneTurns) && j.rottenOneTurns >= 0 ? j.rottenOneTurns : 0;
    j.rottenOneBattleEffect = j.rottenOneHP === 0 || j.playerHP === 0 ? null : YuzuEnchantments.normalizeActive(j.rottenOneBattleEffect);
    j.rottenOneHoneyBattleEffect = j.rottenOneHP === 0 || j.playerHP === 0 ? null : YuzuItems.normalizeHoneyEffect(j.rottenOneHoneyBattleEffect);
    j.honey = YuzuItems.normalizeHoney(j.honey);
    j.weapons = Array.isArray(j.weapons) ? j.weapons : [];
    j.fruits = j.fruits && typeof j.fruits === 'object' ? j.fruits : {};
    return j;
  }
  function getStatus() {
    if (!canEnter()) return { allowed:false };
    const j = state();
    // Initialize only upon legitimate entry.
    if (!Number.isSafeInteger(read().rottenOneHP)) save(j);
    return {
      allowed:true, bossHP:j.rottenOneHP, bossMaxHP:MAX,
      playerHP:j.playerHP, playerMaxHP:PLAYER_MAX,
      weapons:j.weapons, fruits:j.fruits, honey:j.honey,
      battleEffect:j.rottenOneBattleEffect, honeyEffect:j.rottenOneHoneyBattleEffect,
      nextTurn:j.rottenOneTurns+1, warning:(j.rottenOneTurns+1)%4===0 ? 'Corrosive Slam incoming — 20 damage before protection!' : '',
      victory:j.rottenOneHP===0, defeated:j.playerHP===0
    };
  }
  const fail = message => ({ok:false,message});
  function attack(index) {
    if (!canEnter()) return fail('The final chamber is sealed.');
    const j=state();
    if (j.playerHP===0) return fail('Recover your health first.');
    if (j.rottenOneHP===0) return fail('The Rotten One has already fallen.');
    if(YuzuRanged.isToken(index)){
      const shot=YuzuRanged.consume(j,index);
      if(!shot)return fail('No usable ranged weapon or ammunition.');
      const damage=Math.min(j.rottenOneHP,shot.damage);
      j.rottenOneHP-=damage;
      if(j.rottenOneHP===0){j.rottenOneBattleEffect=null;j.rottenOneHoneyBattleEffect=null;}
      try{save(j);}catch(error){return fail('Attack could not be saved.');}
      return {ok:true,message:shot.name+' dealt '+damage+' damage!',enemy:'No counterattack.',attack:true};
    }
    const weapon=j.weapons[index];
    if (!Number.isSafeInteger(index)||index<0||!weapon||!count(weapon.uses)||!Object.hasOwn(YuzuItems.grades,weapon.grade)) return fail('No usable weapon selected.');
    const grade=YuzuItems.grades[weapon.grade];
    if (weapon.uses>grade.uses) return fail('Invalid weapon durability.');
    const turn=++j.rottenOneTurns;
    const damage=Math.min(j.rottenOneHP,YuzuEnchantments.weaponDamage(weapon));
    j.rottenOneHP-=damage;
    const messages=['You dealt '+damage+' damage!'];
    const coating=YuzuEnchantments.attackCoating(weapon);
    if (coating) {
      const info=YuzuEnchantments.describe(coating);
      if (j.rottenOneBattleEffect) messages.push('Previous enchantment replaced.');
      j.rottenOneBattleEffect={...coating,remaining:info.turns};
      delete weapon.coating; delete weapon.poisonGrade;
      messages.push(info.icon+' '+info.name+' activated!');
    }
    weapon.uses--;
    if (weapon.uses===0) j.weapons.splice(index,1);
    const active=j.rottenOneBattleEffect;
    if (active) {
      const info=YuzuEnchantments.describe(active);
      if (info.type==='oil') {
        const healed=Math.min(PLAYER_MAX-j.playerHP,info.amount);
        j.playerHP+=healed;
        messages.push(info.icon+' Restored '+healed+' HP.');
      } else {
        const bonus=Math.min(j.rottenOneHP,info.amount);
        j.rottenOneHP-=bonus;
        if (bonus>0) messages.push(info.icon+' '+info.name+': +'+bonus+' damage.');
      }
      if (--active.remaining===0) { j.rottenOneBattleEffect=null; messages.push(info.name+' expired.'); }
    }
    let enemy='No counterattack.';
    if (j.rottenOneHP>0) {
      let incoming=turn%4===0?20:15;
      const special=turn%4===0;
      const honey=j.rottenOneHoneyBattleEffect;
      if (honey) {
        const old=incoming;
        const item=YuzuItems.honey[honey.grade];
        incoming=Math.max(1,Math.min(old-1,Math.round(old*(1-item.reduction))));
        messages.push('🍯 Honey prevented '+(old-incoming)+' damage.');
        if (--honey.remaining===0) { j.rottenOneHoneyBattleEffect=null; messages.push('Honey protection expired.'); }
      }
      const actual=Math.min(j.playerHP,incoming);
      j.playerHP-=actual;
      enemy=(special?'Corrosive Slam — ':'Claw strike — ')+actual+' damage.';
    }
    if (j.rottenOneHP===0||j.playerHP===0) {
      j.rottenOneBattleEffect=null;
      j.rottenOneHoneyBattleEffect=null;
    }
    save(j);
    return {ok:true,message:messages.join(' '),enemy,attack:true};
  }
  function heal(gradeName) {
    if (!canEnter()) return fail('The final chamber is sealed.');
    const j=state();
    if (j.rottenOneHP===0) return fail('The battle is over.');
    if (!Object.hasOwn(YuzuItems.grades,gradeName)||!count(j.fruits[gradeName])) return fail('No fruit of this type.');
    if (j.playerHP>=PLAYER_MAX) return fail('Your health is already full.');
    const healed=Math.min(PLAYER_MAX-j.playerHP,YuzuItems.grades[gradeName].healing);
    j.playerHP+=healed; j.fruits[gradeName]--;
    save(j);
    return {ok:true,message:'Restored '+healed+' HP!',enemy:'No counterattack.'};
  }
  function useHoney(grade) {
    if (!canEnter()) return fail('The final chamber is sealed.');
    const j=state();
    if (j.rottenOneHP===0||j.playerHP===0) return fail('Honey cannot be used right now.');
    if (!Object.hasOwn(YuzuItems.honey,grade)||!count(j.honey[grade])) return fail('You do not have this honey.');
    if (j.rottenOneHoneyBattleEffect) return fail('Honey protection is already active.');
    const item=YuzuItems.honey[grade];
    j.honey[grade]--;
    j.rottenOneHoneyBattleEffect={grade,remaining:item.turns};
    save(j);
    return {ok:true,message:item.name+' activated for '+item.turns+' turns.',enemy:'No counterattack.'};
  }
  return {getStatus,attack,heal,useHoney};
})();
