// Sacred Dungeon battle interface
const battleDialogue = document.getElementById('battleDialogue');
const battleEffectStatus = document.createElement('p');
battleEffectStatus.id = 'battleEffectStatus';
battleEffectStatus.setAttribute('role', 'status');
battleEffectStatus.style.cssText = 'color:#f5dcad;background:#25202be8;border:1px solid #b69a62;border-radius:6px;padding:8px;font-size:14px;line-height:1.4;margin:8px 0';
battleDialogue.insertAdjacentElement('afterend', battleEffectStatus);
function renderCombatSummary(status, message = '') {

  let panel =
    document.getElementById('combatSummary');

  if (!panel) {

    panel = document.createElement('section');

    panel.id = 'combatSummary';
    panel.setAttribute('aria-live', 'polite');

    panel.innerHTML = `
      <p id="combatPlayerAction">⚔️ Awaiting your move.</p>
      <p id="combatBossAction">🐉 Awaiting enemy action.</p>
      <p id="combatCurrentEffect">Choose a weapon.</p>
    `;

    document.querySelector('.battle-scene')
      .appendChild(panel);
  }

  const playerLine =
    document.getElementById('combatPlayerAction');

  const bossLine =
    document.getElementById('combatBossAction');

  const effectLine =
    document.getElementById('combatCurrentEffect');

  if (message) {

    const boss = message.match(
   /(?:Gakuro|Shigure|Kagari) dealt \d+ damage\./
    );
const playerMessage = message.replace(
  /(?:Gakuro|Shigure|Kagari) dealt \d+ damage\./,
  ''
).trim();

    playerLine.textContent = `⚔️ ${playerMessage}`;

    bossLine.textContent = boss
      ? `🐉 ${boss[0]}`
      : '🐉 No counterattack.';

    playerLine.title = playerMessage;
  }

  const effects = [];

  if (status.honeyEffect) {

    effects.push(
      `🍯 Protection: ${status.honeyEffect.remaining} turns`
    );
  }

  if (status.battleEffect) {

    const effect =
      YuzuEnchantments.describe(status.battleEffect);

    if (effect) {

      effects.push(
        `${effect.icon} ${effect.label}: ${status.battleEffect.remaining} turns`
      );
    }
  }

  effectLine.textContent = status.victory
    ? '✓ Victory!'
    : status.defeated
      ? 'Recover your health.'
      : effects.length
        ? effects.join(' · ')
        : 'Choose your next action.';

 if (
  status.warning &&
  !status.victory &&
  !status.defeated
) {

  effectLine.textContent +=
    ` · ⚠️ ${status.warning}`;

  effectLine.style.color = '#FFAD66';

} else {

  effectLine.style.color = '';
}

effectLine.title = effectLine.textContent;
}

function updateBattle(message = '') {
  YuzuWeaponMerge.sync();
  const status = YuzuBattle.getStatus();
  document.getElementById('bossHealthFill').style.width =
    `${status.bossHP / status.bossMaxHP * 100}%`;
  document.getElementById('bossHealthText').textContent =
    `${status.bossHP} / ${status.bossMaxHP} HP`;
  document.getElementById('playerHealthFill').style.width =
    `${status.playerHP / status.playerMaxHP * 100}%`;
  document.getElementById('playerHealthText').textContent =
    `${status.playerHP} / ${status.playerMaxHP} HP`;
  YuzuStamina.mount("playerHealthFill");
  YuzuCombatFeedback.mount("playerHealthFill",status.battleEffect,status.honeyEffect,status.warning);

  const active = status.battleEffect;
  const effect = YuzuEnchantments.describe(active);
  battleEffectStatus.hidden = !effect;
  battleEffectStatus.style.display = effect ? 'block' : 'none';
  battleEffectStatus.textContent = effect
    ? `${effect.icon} ${effect.label}: +${effect.amount} ${effect.type === 'oil' ? 'HP healing' : 'damage'}/turn · ${active.remaining} attack(s) remaining`
    : '';

  renderBattleWeapons(status);
renderBattleFruits(status);
renderBattleHoney(status);
renderCombatSummary(status, message);

if (status.victory) {
const victoryMessage = {
  1: 'We did it! Gakuro has fallen. I can feel the darkness leaving the sacred roots!',
  2: 'The curse is broken! Shigure remembers us.',
  3: 'The sacred flames have calmed. Kagari is finally free!'
}[status.dungeon];
  battleDialogue.textContent =
    (message ? message + ' ' : '') + victoryMessage;

  window.dispatchEvent(
    new Event(
    status.dungeon === 3
  ? 'kagariVictory'
  : status.dungeon === 2
    ? 'shigureVictory'
    : 'gakuroVictory'
    )
  );

} else if (status.defeated) {

  battleDialogue.textContent =
    (message ? message + ' ' : '') +
    'Yuzuyu! Please, recover your strength. We cannot continue like this!';

}
}

function renderBattleWeapons(status) {
  const container = document.getElementById('battleWeapons');
  container.replaceChildren();

  YuzuWeaponMerge.entries(status.weapons).forEach(({weapon, index, count}) => {
    const grade = YuzuItems.grades[weapon.grade];
    if (!grade) return;

    const effect = YuzuEnchantments.describe(YuzuEnchantments.fromWeapon(weapon));
    const button = document.createElement('button');
    button.type = 'button';
    button.style.borderColor = grade.color;
    button.style.color = grade.color;
    button.innerHTML = `
      ⚔️ <br>
      <strong>${grade.weapon}${YuzuWeaponMerge.suffix(count)}</strong><br>
      Base damage: ${YuzuEnchantments.weaponDamage(weapon)}<br>
      Uses: ${weapon.uses}/${grade.uses}
    `;
    if (effect) {
      const label = document.createElement('small');
      label.style.cssText = 'display:block;color:#f1d8a6;margin-top:5px;line-height:1.4';
      label.textContent = `${effect.icon} ${effect.label} · ${effect.detail}`;
      button.appendChild(label);
      if (status.battleEffect && effect.type !== 'blackPearl') {
        button.title = 'This coating replaces the currently active enchantment.';
      }
    }
    button.disabled = status.defeated || status.victory;
    button.addEventListener('click', () => updateBattle(YuzuCombatFeedback.perform(()=>YuzuBattle.attack(index),"attack")));
    container.appendChild(button);
  });
  for(const shot of YuzuRanged.currentOptions()){
    const button=document.createElement('button');button.type='button';
    button.style.borderColor=button.style.color=shot.color;
    button.textContent=YuzuRanged.label(shot);
    button.dataset.combatCategory=shot.type==='arrows'?'1':'2';
    button.disabled=status.defeated||status.victory;
    button.addEventListener('click',()=>updateBattle(YuzuCombatFeedback.perform(()=>YuzuBattle.attack(shot.token),"attack")));
    container.appendChild(button);
  }
  if (!container.children.length) container.textContent = 'No weapons available.';
}
function renderBattleHoney(status) {

  let container =
    document.getElementById('battleHoney');

  let heading =
    document.getElementById('battleHoneyHeading');

  if (!container) {

    const inventory =
      document.getElementById('battleWeapons').parentElement;

    heading = document.createElement('h3');
    heading.id = 'battleHoneyHeading';

    container = document.createElement('div');
    container.id = 'battleHoney';

    inventory.prepend(heading, container);
  }

  container.replaceChildren();

  const active = status.honeyEffect;

  heading.textContent = active
    ? `🍯 ${YuzuItems.honey[active.grade].name} — ${active.remaining} turns left`
    : '🍯 Sacred Forest Honey';

  for (const [grade, item] of
    Object.entries(YuzuItems.honey)) {

    const count = status.honey?.[grade] || 0;

    if (count < 1) continue;

    const button = document.createElement('button');

    button.type = 'button';

    button.style.borderColor = item.color;
    button.style.color = item.color;

    button.innerHTML = `
      🍯<br>
      <strong>${item.name}</strong><br>
      -${Math.round(item.reduction * 100)}% enemy DMG<br>
      ${item.turns} turns<br>
      ×${count}
    `;

    button.disabled =
      status.victory ||
      status.defeated ||
      Boolean(active);

    button.addEventListener('click', () => {

      updateBattle(YuzuCombatFeedback.perform(()=>YuzuBattle.useHoney(grade)));

    });

    container.appendChild(button);
  }

  heading.hidden =
    !active && container.children.length === 0;
}

function renderBattleFruits(status) {
  const container = document.getElementById('battleFruits');
  container.replaceChildren();

  for (const [name, grade] of Object.entries(YuzuItems.grades)) {
    const count = status.fruits[name] || 0;
    if (count < 1) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.style.borderColor = grade.color;
    button.style.color = grade.color;
    button.innerHTML = `
      🍋 <br>
      <strong>${grade.fruit}</strong><br>
      Heal: +${grade.healing} HP<br>⚡ ${YuzuStamina.describeFruit(name)}<br>
      ×${count}
    `;
    button.disabled = status.playerHP >= status.playerMaxHP && YuzuStamina.current().full;
    button.addEventListener('click', () => updateBattle(YuzuCombatFeedback.perform(()=>YuzuBattle.heal(name))));
    container.appendChild(button);
  }
  if (!container.children.length) container.textContent = 'No healing fruits available.';
}

document.getElementById('retreatBattle').addEventListener('click', () => {
  window.location.href = 'garden.html';
});
window.addEventListener('storage', event => {
  if (event.key === 'yuzuyuGardenJournal') updateBattle();
});
updateBattle();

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
