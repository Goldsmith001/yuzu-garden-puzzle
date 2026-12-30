// Shared finale battle engine. No changes to the first five guardians.
const YuzuFinaleBattle = (() => {
  'use strict';
  const F=YuzuFinale, n=F.fromUrl(), b=F.bosses[n], MAX_PLAYER=100;
  const count=v=>Number.isSafeInteger(v)&&v>0?v:0;
  const fail=message=>({ok:false,message});
  function allowed(){
    const j=F.read();
    return !!b&&F.available(j,n)&&j.finaleBosses?.[n]?.introSeen===true&&F.explorationComplete(j,n);
  }
  function state(){
    const j=F.read();
    j.finaleBosses=F.normalize(j.finaleBosses);
    const s=j.finaleBosses[n];
    const initial=s.hp===null;
    if(initial)s.hp=b.hp;
    j.playerHP=Number.isSafeInteger(j.playerHP)?Math.min(MAX_PLAYER,Math.max(0,j.playerHP)):MAX_PLAYER;
    if(j.playerHP===0){s.battleEffect=null;s.honeyEffect=null;}
    j.weapons=Array.isArray(j.weapons)?j.weapons:[];
    j.fruits=j.fruits&&typeof j.fruits==='object'?j.fruits:{};
    j.honey=YuzuItems.normalizeHoney(j.honey);
    return {j,s,initial};
  }
  function getStatus(){
    if(!allowed())return {allowed:false};
    const {j,s,initial}=state();if(initial)F.save(j);
    const incoming=F.getAttack(n,s.hp,s.turns+1);
    const warning=(incoming.special?incoming.label+' incoming — '+incoming.damage+' damage before protection!': '')+
      (incoming.enraged?' • The Overlord has unleashed his final form.':'');
    return {allowed:true,bossHP:s.hp,bossMaxHP:b.hp,playerHP:j.playerHP,playerMaxHP:MAX_PLAYER,weapons:j.weapons,fruits:j.fruits,honey:j.honey,battleEffect:s.battleEffect,honeyEffect:s.honeyEffect,nextTurn:s.turns+1,warning,victory:s.hp===0,defeated:j.playerHP===0};
  }
  function attack(index){
    if(!allowed())return fail('The way is sealed.');
    const {j,s}=state();
    if(j.playerHP===0)return fail('Recover your health first.');
    if(s.hp===0)return fail('This enemy has already fallen.');
    if(YuzuRanged.isToken(index)){
      const shot=YuzuRanged.consume(j,index);
      if(!shot)return fail('No usable ranged weapon or ammunition.');
      const damage=Math.min(s.hp,shot.damage);s.hp-=damage;
      if(s.hp===0){s.battleEffect=null;s.honeyEffect=null;}
      try{F.save(j);}catch(error){return fail('Attack could not be saved.');}
      return {ok:true,message:shot.name+' dealt '+damage+' damage!',enemy:'No counterattack.',attack:true};
    }
    const weapon=j.weapons[index];
    if(!Number.isSafeInteger(index)||index<0||!weapon||!count(weapon.uses)||!Object.hasOwn(YuzuItems.grades,weapon.grade))return fail('No usable weapon selected.');
    const g=YuzuItems.grades[weapon.grade];if(weapon.uses>g.uses)return fail('Invalid weapon durability.');
    const preAttackHP=s.hp, turn=++s.turns, damage=Math.min(s.hp,YuzuEnchantments.weaponDamage(weapon));s.hp-=damage;
    const messages=['You dealt '+damage+' damage!'];
    const coating=YuzuEnchantments.attackCoating(weapon);
    if(coating){
      const info=YuzuEnchantments.describe(coating);
      if(s.battleEffect)messages.push('Previous enchantment replaced.');
      s.battleEffect={...coating,remaining:info.turns};
      delete weapon.coating;delete weapon.poisonGrade;
      messages.push(info.icon+' '+info.name+' activated!');
    }
    weapon.uses--;if(weapon.uses===0)j.weapons.splice(index,1);
    if(s.battleEffect){
      const active=s.battleEffect,info=YuzuEnchantments.describe(active);
      if(info.type==='oil'){
        const healed=Math.min(MAX_PLAYER-j.playerHP,info.amount);j.playerHP+=healed;messages.push(info.icon+' Restored '+healed+' HP.');
      }else{
        const bonus=Math.min(s.hp,info.amount);s.hp-=bonus;if(bonus)messages.push(info.icon+' '+info.name+': +'+bonus+' damage.');
      }
      if(--active.remaining===0){s.battleEffect=null;messages.push(info.name+' expired.');}
    }
    let enemy='No counterattack.';
    if(s.hp>0){
      const hit=F.getAttack(n,preAttackHP,turn);
      let incoming=hit.damage;
      if(s.honeyEffect){
        const h=s.honeyEffect,old=incoming, item=YuzuItems.honey[h.grade];
        incoming=Math.max(1,Math.min(old-1,Math.round(old*(1-item.reduction))));
        messages.push('🍯 Honey prevented '+(old-incoming)+' damage.');
        if(--h.remaining===0){s.honeyEffect=null;messages.push('Honey protection expired.');}
      }
      const actual=Math.min(j.playerHP,incoming);j.playerHP-=actual;
      enemy=hit.label+' — '+actual+' damage.';
      if(n===8&&hit.special&&actual>0){
        const drained=Math.min(b.hp-s.hp,actual);s.hp+=drained;
        if(drained)enemy+=' Restored '+drained+' boss HP.';
      }
    }
    if(s.hp===0||j.playerHP===0){s.battleEffect=null;s.honeyEffect=null;}
    F.save(j);
    return {ok:true,message:messages.join(' '),enemy,attack:true};
  }
  function heal(grade){
    if(!allowed())return fail('The way is sealed.');
    const {j,s}=state();if(s.hp===0)return fail('The battle is over.');
    if(!Object.hasOwn(YuzuItems.grades,grade)||!count(j.fruits[grade]))return fail('No fruit of this type.');
    if(j.playerHP>=MAX_PLAYER)return fail('Your health is already full.');
    const amount=Math.min(MAX_PLAYER-j.playerHP,YuzuItems.grades[grade].healing);j.playerHP+=amount;j.fruits[grade]--;F.save(j);
    return {ok:true,message:'Restored '+amount+' HP!',enemy:'No counterattack.'};
  }
  function useHoney(grade){
    if(!allowed())return fail('The way is sealed.');
    const {j,s}=state();if(s.hp===0||j.playerHP===0)return fail('Honey cannot be used right now.');
    if(!Object.hasOwn(YuzuItems.honey,grade)||!count(j.honey[grade]))return fail('You do not have this honey.');
    if(s.honeyEffect)return fail('Honey protection is already active.');
    const item=YuzuItems.honey[grade];j.honey[grade]--;s.honeyEffect={grade,remaining:item.turns};F.save(j);
    return {ok:true,message:item.name+' activated for '+item.turns+' turns.',enemy:'No counterattack.'};
  }
  return {getStatus,attack,heal,useHoney};
})();
