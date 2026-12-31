(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const engine=YuzuEvilYuzuyuBattle;
  let busy=false, leaving=false;
  function action(fn,kind='auto') {
    if (busy||leaving) return;
    busy=true;
    try {
      const result=YuzuCombatFeedback.perform(fn,kind);
      $('battlePlayerAction').textContent=result.message;
      $('battleEnemyAction').textContent=result.ok ? result.enemy : '';
    } catch(error) {
      console.error('Fallen Divinity action:',error);
      $('battlePlayerAction').textContent='Could not save your action. Please try again.';
    } finally { busy=false; refresh(); }
  }
  function refresh() {
    if(leaving)return;
    try {
      YuzuWeaponMerge.sync();
      const s=engine.getStatus();
      if(!s.allowed){leaving=true;window.location.replace('dungeon5.html');return;}
      if(s.victory){leaving=true;window.location.replace('evil-yuzuyu-victory.html');return;}
      $('bossHealthFill').style.width=(s.bossHP/s.bossMaxHP*100)+'%';
      $('bossHealthFill').parentElement.setAttribute('aria-valuenow',String(s.bossHP));
      $('bossHealthText').textContent=s.bossHP+' / '+s.bossMaxHP+' HP';
      $('playerHealthFill').style.width=(s.playerHP/s.playerMaxHP*100)+'%';
      $('playerHealthFill').parentElement.setAttribute('aria-valuenow',String(s.playerHP));
      $('playerHealthText').textContent=s.playerHP+' / '+s.playerMaxHP+' HP';
      YuzuStamina.mount('playerHealthFill');
      YuzuCombatFeedback.mount('playerHealthFill',s.battleEffect,s.honeyEffect,s.warning);
      $('divinityWarning').textContent=s.defeated?'Recover your health to continue.':s.warning;
      $('battleDialogue').textContent=s.defeated?'Please recover your strength. My reflection is still waiting.':'Stand with me. Her shadowflame is dangerous, but the Blade of the Eternal Dawn will guide us.';
      const effects=[];
      if(s.battleEffect){const e=YuzuEnchantments.describe(s.battleEffect);if(e)effects.push(e.icon+' '+e.label+' · '+s.battleEffect.remaining+' turns');}
      if(s.honeyEffect)effects.push('🍯 Protection · '+s.honeyEffect.remaining+' turns');
      $('battleEffects').textContent=effects.join(' · ');
      const weapons=$('battleWeapons');
      const strip=YuzuCombatStrip.mount(weapons,[weapons,$('battleHoney'),$('battleFruits')]);
      strip.set(YuzuCombatStrip.standard(s,engine,action));
    } catch(error){console.error('Fallen Divinity battle:',error);$('battlePlayerAction').textContent='Could not load combat. Please reload.';}
  }
  $('retreatBattle').addEventListener('click',()=>{window.location.href='dungeon5.html';});
  window.addEventListener('storage',e=>{if(e.key==='yuzuyuGardenJournal'&&!busy)refresh();});
  window.addEventListener('pageshow',refresh);
  refresh();
})();
