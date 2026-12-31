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
    return b;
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
      const weapons=$('battleWeapons');weapons.replaceChildren();
      YuzuWeaponMerge.entries(s.weapons).forEach(({weapon:w,index:i,count})=>{
        const g=YuzuItems.grades[w.grade];if(!g||!Number.isSafeInteger(w.uses)||w.uses<1)return;
        const e=YuzuEnchantments.describe(YuzuEnchantments.fromWeapon(w));
        button(weapons,g.color,'⚔️ '+g.weapon+YuzuWeaponMerge.suffix(count),YuzuEnchantments.weaponDamage(w)+' base DMG · '+w.uses+'/'+g.uses+' uses',s.defeated,()=>engine.attack(i),e?e.icon+' '+e.label:'');
      });
      for(const shot of YuzuRanged.currentOptions()){
        button(weapons,shot.color,shot.icon+' '+shot.name,shot.damage+' DMG · ×'+shot.count+' · No retaliation',s.defeated,()=>engine.attack(shot.token)).dataset.combatCategory=shot.type==='arrows'?'1':'2';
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

;(()=>{
 const labels=['Swords','Arrows','Shurikens','Foods'];
 const $=id=>document.getElementById(id);
 const weapons=$('battleWeapons'), foods=['battleHoney', 'battleFruits'].map($).filter(Boolean);
 if(!weapons||!foods.length)return;
 let selected=0;
 const tabs=document.createElement('div');tabs.className='yuzu-combat-tabs';tabs.setAttribute('aria-label','Combat inventory categories');
 const style=document.createElement('style');style.textContent=`.yuzu-combat-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:4px 0 8px;grid-column:1/-1}.yuzu-combat-tabs button{min-width:0;padding:6px 2px;font:inherit;font-size:clamp(10px,1.3vw,15px);color:#efd39f;background:#302832;border:1px solid #92764d;border-radius:6px;cursor:pointer}.yuzu-combat-tabs button[aria-pressed=true]{background:#735638;border-color:#efcf94}.yuzu-tab-hidden{display:none!important}.yuzu-tab-list{max-height:clamp(65px,24vh,240px);overflow-y:auto;min-height:0;overscroll-behavior:contain}.yuzu-tab-empty{font-size:.85em;color:#e3cda7;grid-column:1/-1}`;document.head.append(style);
 const first=[weapons,...foods].sort((a,b)=>a.compareDocumentPosition(b)&2?1:-1)[0];
 const heading=el=>el.previousElementSibling?.matches('h3,h4')?el.previousElementSibling:null;
 (heading(first)||first).before(tabs);
 const empty=document.createElement('div');empty.className='yuzu-tab-empty';empty.textContent='No usable items in this category.';weapons.after(empty);
 const hide=(el,v)=>{if(el)el.classList.toggle('yuzu-tab-hidden',v);};
 function update(){
  tabs.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
  hide(weapons,selected===3);hide(heading(weapons),true);
  let count=0;
  for(const b of weapons.querySelectorAll('button')){const cat=Number(b.dataset.combatCategory || 0);hide(b,cat!==selected);if(cat===selected)count++;}
  for(const el of foods){hide(el,selected!==3);hide(heading(el),selected!==3);}
  hide(empty,selected===3||count>0||!weapons.querySelector('button'));
 }
 labels.forEach((label,i)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{selected=i;weapons.scrollTop=0;update();};tabs.append(b);});
 for(const el of [weapons,...foods])el.classList.add('yuzu-tab-list');
 const observer=new MutationObserver(update);for(const el of [weapons,...foods])observer.observe(el,{childList:true});update();
})();
