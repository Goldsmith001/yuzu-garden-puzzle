(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const F=YuzuFinale, n=F.fromUrl(), b=F.bosses[n], engine=YuzuFinaleBattle;
  if(!b){window.location.replace('garden.html');return;}
  document.querySelector('.battle-scene').style.backgroundImage="url('"+b.artwork+"')";
  $('finaleBossName').textContent=b.name;
  $('finaleBossTitle').textContent=b.title;
  $('bossHealthFill').parentElement.setAttribute('aria-valuemax',String(b.hp));
  let busy=false, leaving=false;
  function action(fn,kind='auto') {
    if (busy||leaving) return;
    busy=true;
    try {
      const result=YuzuCombatFeedback.perform(fn,kind);
      $('battlePlayerAction').textContent=result.message;
      $('battleEnemyAction').textContent=result.ok ? result.enemy : '';
    } catch(error) {
      console.error('Finale action:',error);
      $('battlePlayerAction').textContent='Could not save your action. Please try again.';
    } finally { busy=false; refresh(); }
  }
  function refresh() {
    if(leaving)return;
    try {
      YuzuWeaponMerge.sync();
      const s=engine.getStatus();
      if(!s.allowed){leaving=true;window.location.replace(F.route('dungeon',n));return;}
      if(s.victory){leaving=true;window.location.replace(F.route('victory',n));return;}
      $('bossHealthFill').style.width=(s.bossHP/s.bossMaxHP*100)+'%';
      $('bossHealthFill').parentElement.setAttribute('aria-valuenow',String(s.bossHP));
      $('bossHealthText').textContent=s.bossHP+' / '+s.bossMaxHP+' HP';
      $('playerHealthFill').style.width=(s.playerHP/s.playerMaxHP*100)+'%';
      $('playerHealthFill').parentElement.setAttribute('aria-valuenow',String(s.playerHP));
      $('playerHealthText').textContent=s.playerHP+' / '+s.playerMaxHP+' HP';
      YuzuStamina.mount('playerHealthFill');
      YuzuCombatFeedback.mount('playerHealthFill',s.battleEffect,s.honeyEffect,s.warning);
      $('divinityWarning').textContent=s.defeated?'Recover your health to continue.':s.warning;
      $('battleDialogue').textContent=s.defeated?'Please recover your strength. Our enemy is still waiting.':'Stand with me. We shall overcome this darkness together.';
      const effects=[];
      if(s.battleEffect){const e=YuzuEnchantments.describe(s.battleEffect);if(e)effects.push(e.icon+' '+e.label+' · '+s.battleEffect.remaining+' turns');}
      if(s.honeyEffect)effects.push('🍯 Protection · '+s.honeyEffect.remaining+' turns');
      $('battleEffects').textContent=effects.join(' · ');
      const weapons=$('battleWeapons');
      const strip=YuzuCombatStrip.mount(weapons,[weapons,$('battleHoney'),$('battleFruits')]);
      strip.set(YuzuCombatStrip.standard(s,engine,action));
    } catch(error){console.error('Finale battle:',error);$('battlePlayerAction').textContent='Could not load combat. Please reload.';}
  }
  $('retreatBattle').addEventListener('click',()=>{window.location.href=F.route('dungeon',n);});
  window.addEventListener('storage',e=>{if(e.key==='yuzuyuGardenJournal'&&!busy)refresh();});
  window.addEventListener('pageshow',refresh);
  refresh();
})();
