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
  function action(fn) {
    if (busy||leaving) return;
    busy=true;
    try {
      const result=YuzuCombatFeedback.perform(fn);
      $('battlePlayerAction').textContent=result.message;
      $('battleEnemyAction').textContent=result.ok ? result.enemy : '';
    } catch(error) {
      console.error('Finale action:',error);
      $('battlePlayerAction').textContent='Could not save your action. Please try again.';
    } finally { busy=false; refresh(); }
  }
  function button(container,color,title,detail,disabled,onClick,extra='') {
    const b=document.createElement('button');
    b.type='button'; b.style.color=color; b.style.borderColor=color;
    const strong=document.createElement('strong'); strong.textContent=title;
    const info=document.createElement('span'); info.textContent=detail;
    b.append(strong,info);
    if(extra){const span=document.createElement('span');span.textContent=extra;b.append(span);}
    b.disabled=disabled;
    b.addEventListener('click',()=>action(onClick));
    container.append(b);
  }
  function refresh() {
    if(leaving)return;
    try {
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
      const weapons=$('battleWeapons');weapons.replaceChildren();
      s.weapons.forEach((w,i)=>{
        const g=YuzuItems.grades[w.grade];if(!g||!Number.isSafeInteger(w.uses)||w.uses<1)return;
        const e=YuzuEnchantments.describe(YuzuEnchantments.fromWeapon(w));
        button(weapons,g.color,'⚔️ '+g.weapon,YuzuEnchantments.weaponDamage(w)+' base DMG · '+w.uses+'/'+g.uses+' uses',s.defeated,()=>engine.attack(i),e?e.icon+' '+e.label:'');
      });
      for(const shot of YuzuRanged.currentOptions()){
        button(weapons,shot.color,shot.icon+' '+shot.name,shot.damage+' DMG · ×'+shot.count+' · No retaliation',s.defeated,()=>engine.attack(shot.token));
      }
      if(!weapons.children.length)weapons.textContent='No weapons available.';
      const honey=$('battleHoney');honey.replaceChildren();
      for(const [id,item] of Object.entries(YuzuItems.honey)){
        if(!(s.honey[id]>0))continue;
        button(honey,item.color,'🍯 '+item.name,'-'+Math.round(item.reduction*100)+'% DMG · '+item.turns+' turns · ×'+s.honey[id],s.defeated||!!s.honeyEffect,()=>engine.useHoney(id));
      }
      if(!honey.children.length)honey.textContent='No honey available.';
      const fruit=$('battleFruits');fruit.replaceChildren();
      for(const [id,item] of Object.entries(YuzuItems.grades)){
        if(!(s.fruits[id]>0))continue;
        button(fruit,item.color,'🍋 '+item.fruit,'+'+item.healing+' HP · '+YuzuStamina.describeFruit(id)+' · ×'+s.fruits[id],s.playerHP>=s.playerMaxHP&&YuzuStamina.current().full,()=>engine.heal(id));
      }
      if(!fruit.children.length)fruit.textContent='No healing fruits available.';
    } catch(error){console.error('Finale battle:',error);$('battlePlayerAction').textContent='Could not load combat. Please reload.';}
  }
  $('retreatBattle').addEventListener('click',()=>{window.location.href=F.route('dungeon',n);});
  window.addEventListener('storage',e=>{if(e.key==='yuzuyuGardenJournal'&&!busy)refresh();});
  window.addEventListener('pageshow',refresh);
  refresh();
})();
