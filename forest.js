// Hidden Forest interface

const forestDialogue =
  document.getElementById('forestDialogue');

const forestTimer =
  document.getElementById('forestTimer');

const forestFill =
  document.getElementById('forestFill');

const startButton =
  document.getElementById('startForest');

const collectButton =
  document.getElementById('collectForest');

const introDialog =
  document.getElementById('forestIntroDialog');

const rewardDialog =
  document.getElementById('forestRewardDialog');
const encounterButton =
  document.getElementById('openForestEncounter');

const encounterDialog =
  document.getElementById('forestEncounterDialog');

// Format expedition countdown

function formatForestTime(ms) {

  const seconds = Math.ceil(Math.max(0, ms) / 1000);

  return [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60
  ].map(n => String(n).padStart(2, '0')).join(':');
}

// Refresh expedition interface

function updateForest() {

  const status = YuzuForest.getStatus();

  forestFill.style.width = `${status.percentage}%`;

  startButton.hidden = status.active || status.ready;
  startButton.disabled = !status.canStart;

  collectButton.hidden = !status.ready;
  encounterButton.hidden = !status.encounter;

if (status.encounter) {

  startButton.hidden = true;
  collectButton.hidden = true;

  forestFill.style.width = '100%';

  forestTimer.textContent = 'A Mysterious Encounter';

  forestDialogue.textContent =
    'Wait! Something has caught my attention ' +
    'among the trees. Shall we take a closer look?';

  return;
}

  if (status.active) {

    forestTimer.textContent =
      formatForestTime(status.remainingMs);

    forestDialogue.textContent =
      'The forest is peaceful today. ' +
      'Let us see what treasures await us.';

  } else if (status.ready) {

    forestTimer.textContent = 'Expedition Completed!';

    forestDialogue.textContent =
      'Look what we found! Let us bring these supplies home.';

  } else if (!status.canStart) {

    forestFill.style.width = '100%';

    forestTimer.textContent =
      'Next expedition: ' +
      formatForestTime(status.nextResetMs);

    forestDialogue.textContent =
      'We have gathered enough for today. ' +
      'Let us give the forest some time to recover.';

  } else {

    forestTimer.textContent = '04:00:00';

    forestDialogue.textContent =
      'The forest is full of little treasures. ' +
      'Shall we see what we can find today?';

  }
}

// Start expedition

startButton.addEventListener('click', () => {

  if (!YuzuForest.getStatus().introSeen) {

    introDialog.showModal();
    return;

  }

  const error = YuzuForest.start();

  if (error) {
    alert(error);
  }

  updateForest();

});

// First visit story

document.getElementById('forestIntroContinue')
  .addEventListener('click', () => {

    YuzuForest.finishIntro();

    introDialog.close();

    updateForest();

  });

// Collect expedition rewards
function showForestRewards(rewards, title, message) {

  document.getElementById('forestRewardTitle')
    .textContent = title;

  document.getElementById('forestRewardDialogue')
    .textContent = message;

  const container =
    document.getElementById('forestRewards');

  container.replaceChildren();

  for (const reward of rewards) {

    const slot = document.createElement('div');

    slot.className = 'forest-reward-slot';
    slot.style.borderColor = reward.color;

    const icon = document.createElement('span');

    icon.className = 'forest-reward-icon';
    icon.textContent = reward.icon;

    const name = document.createElement('strong');

    name.textContent = reward.name;
    name.style.color = reward.color;

    const info = document.createElement('small');

    info.textContent = !reward.added
      ? 'Inventory full'
      : reward.guaranteed
        ? '×1 — Guaranteed'
        : '×'+(reward.quantity || 1);

    slot.append(icon, name, info);

    container.appendChild(slot);
  }

  if (!rewardDialog.open) {
    rewardDialog.showModal();
  }
}

collectButton.addEventListener('click', () => {

  const result = YuzuForest.collect();

  if (result.error) {
    alert(result.error);
    updateForest();
    return;
  }

  showForestRewards(
    result.rewards,
    'Expedition Completed!',
    'Our little adventure was quite fruitful!'
  );

  updateForest();

});
document.getElementById('forestRewardContinue')
  .addEventListener('click', () => {

    rewardDialog.close();

    if (YuzuForest.getStatus().encounter) {
      showForestEncounter();
    }

  });

// Return to garden

document.getElementById('returnToGarden')
  .addEventListener('click', () => {

    window.location.href = 'garden.html';

  });

// Refresh timers

updateForest();

setInterval(updateForest, 1000);

if (!YuzuForest.getStatus().introSeen) {
  introDialog.showModal();
}
encounterButton.addEventListener('click', () => {

  showForestEncounter();

});
function showForestEncounter() {

  const status = YuzuForest.getStatus();
  const encounter = status.encounter;

  if (!encounter) return;

  const stories = {

    wolf:
      'Koharu: Wait! A wolf is blocking our path. ' +
      'We can drive it away or quietly retreat.',

    bear:
      'Koharu: Be careful! That enormous bear ' +
      'does not look particularly friendly.',

    fox:
      'Koharu: Look at that little fox! ' +
      'I wonder what it wants to show us.',

    beehive:
      'Koharu: What a beautiful golden beehive! ' +
      'Perhaps we can gather some sacred honey.',

    satchel:
      'Koharu: Someone seems to have forgotten ' +
      'their satchel beside this old tree.'
  };

  document.getElementById('forestEncounterTitle')
    .textContent = encounter.name;

  document.getElementById('forestEncounterDialogue')
    .textContent = stories[encounter.type];

  const artwork =
    document.getElementById('forestEncounterArtwork');

  artwork.dataset.encounter = encounter.type;
  artwork.textContent = '';

  const hostile = encounter.maxHP > 0;

  document.getElementById('forestEncounterCombat')
    .hidden = !hostile;

  document.getElementById('forestEncounterCollect')
    .hidden = hostile;

  if (hostile) {

    document.getElementById('forestPlayerAction')
      .textContent = '⚔️ Awaiting your move.';

    document.getElementById('forestEnemyAction')
      .textContent = 'Awaiting enemy action.';

    renderForestBattle(status);
  }

  if (!encounterDialog.open) {
    encounterDialog.showModal();
  }
}

// Peaceful discovery

document.getElementById('forestEncounterCollect')
  .addEventListener('click', () => {

    const result = YuzuForest.resolveEncounter();

    if (result.error) {
      alert(result.error);
      return;
    }

    encounterDialog.close();

    showForestRewards(
      result.rewards,
      'Forest Discovery',
      result.message
    );

    updateForest();
  });

// Postpone encounter

document.getElementById('forestEncounterLater')
  .addEventListener('click', () => {

    encounterDialog.close();

  });

// Avoid encounter permanently

document.getElementById('forestEncounterRetreat')
  .addEventListener('click', () => {

    YuzuForest.retreatEncounter();

    encounterDialog.close();

    updateForest();
  });
function handleForestBattleResult(result) {

  if (result.error) {

    document.getElementById('forestPlayerAction')
      .textContent = result.error;

    return;
  }

  if (result.finished) {

    encounterDialog.close();

    showForestRewards(
      result.rewards || [],
      result.rewards?.length
        ? 'Encounter Completed!'
        : 'Return to Safety',
      result.message
    );

    updateForest();

    return;
  }

  renderForestBattle(
    YuzuForest.getStatus(),
    result.message
  );
}

function renderForestBattle(status, message = '') {
  if (YuzuWeaponMerge.sync()) status = YuzuForest.getStatus();

  const enemy = status.encounter;

  if (!enemy) return;

  // Health bars

  document.getElementById('forestEnemyHP')
    .textContent =
      `${enemy.name} — ${enemy.hp}/${enemy.maxHP} HP`;

  document.getElementById('forestEnemyFill')
    .style.width =
      `${enemy.hp / enemy.maxHP * 100}%`;

  document.getElementById('forestPlayerHP')
    .textContent =
      `Yuzuyu — ${status.playerHP}/100 HP`;

  document.getElementById('forestPlayerFill')
    .style.width =
      `${status.playerHP}%`;
  YuzuStamina.mount("forestPlayerFill");
  YuzuCombatFeedback.mount("forestPlayerFill",enemy.battleEffect,enemy.honeyEffect);

  // Compact combat summary

  if (message) {

    const counterPattern =
      /(?:Forest Wolf|Ancient Forest Bear) dealt \d+ damage\./;

    const counter = message.match(counterPattern);

    document.getElementById('forestPlayerAction')
      .textContent =
        `⚔️ ${message.replace(counterPattern, '').trim()}`;

    document.getElementById('forestEnemyAction')
      .textContent = counter
        ? `${enemy.icon} ${counter[0]}`
        : 'No counterattack.';
  }

  const effects = [];

  if (enemy.honeyEffect) {

    effects.push(
      `🍯 Protection: ${enemy.honeyEffect.remaining} turns`
    );
  }

  if (enemy.battleEffect) {

    const item =
      YuzuEnchantments.describe(enemy.battleEffect);

    if (item) {

      effects.push(
        `${item.icon} ${item.name}: ${enemy.battleEffect.remaining} turns`
      );
    }
  }

  document.getElementById('forestCombatEffects')
    .textContent = effects.length
      ? effects.join(' · ')
      : 'Choose your next action.';

  // Combat inventory

  const weapons =
    document.getElementById('forestBattleWeapons');

  const honey =
    document.getElementById('forestBattleHoney');

  const fruits =
    document.getElementById('forestBattleFruits');

  weapons.replaceChildren();
  honey.replaceChildren();
  fruits.replaceChildren();

  function addButton(
    container, icon, name,
    details, color, disabled, action
  ) {

    const button = document.createElement('button');

    button.type = 'button';

    button.style.borderColor = color;
    button.style.color = color;

    const symbol = document.createElement('span');
    symbol.textContent = icon;

    const title = document.createElement('strong');
    title.textContent = name;

    const info = document.createElement('small');
    info.textContent = details;

    button.append(symbol, title, info);

    button.disabled = disabled;

    button.addEventListener('click', () => {

      handleForestBattleResult(YuzuCombatFeedback.perform(action,container===weapons?"attack":"auto"));

    });

    container.appendChild(button);
    return button;
  }

  // Weapons

  YuzuWeaponMerge.entries(status.weapons).forEach(({weapon,index,count}) => {

    const grade = YuzuItems.grades[weapon.grade];

    if (!grade) return;

    const coating =
      YuzuEnchantments.describe(
        YuzuEnchantments.fromWeapon(weapon)
      );

    addButton(
      weapons,
      coating ? coating.icon : '🗡️',
      grade.weapon + YuzuWeaponMerge.suffix(count),
      `${YuzuEnchantments.weaponDamage(weapon)} base DMG · ${weapon.uses}/${grade.uses} uses`,
      grade.color,
      status.playerHP <= 0,
      () => YuzuForest.attackEncounter(index)
    );

  });

  for(const shot of YuzuRanged.currentOptions()){
    addButton(weapons,shot.icon,shot.name,shot.damage+' DMG · ×'+shot.count+' · No retaliation',shot.color,status.playerHP<=0,()=>YuzuForest.attackEncounter(shot.token)).dataset.combatCategory=shot.type==='arrows'?'1':'2';
  }
  // Honey

  for (const [grade, item] of
    Object.entries(YuzuItems.honey)) {

    const count = status.honey[grade] || 0;

    if (count < 1) continue;

    addButton(
      honey,
      '🍯',
      item.name,
      `-${Math.round(item.reduction * 100)}% DMG · ×${count}`,
      item.color,
      status.playerHP <= 0 || Boolean(enemy.honeyEffect),
      () => YuzuForest.useEncounterHoney(grade)
    );
  }

  // Healing fruits

  for (const [grade, item] of
    Object.entries(YuzuItems.grades)) {

    const count = status.fruits[grade] || 0;

    if (count < 1) continue;

    addButton(
      fruits,
      '🍋',
      item.fruit,
      `+${item.healing} HP · ${YuzuStamina.describeFruit(grade)} · ×${count}`,
      item.color,
      status.playerHP <= 0 || (status.playerHP >= 100 && YuzuStamina.current().full),
      () => YuzuForest.healEncounter(grade)
    );
  }

  if (!weapons.children.length) {
    weapons.textContent = 'No weapons available.';
  }

  if (!honey.children.length) {
    honey.textContent = 'No honey available.';
  }

  if (!fruits.children.length) {
    fruits.textContent = 'No fruits available.';
  }
}

;(()=>{
 const labels=['Swords','Arrows','Shurikens','Foods'];
 const $=id=>document.getElementById(id);
 const weapons=$('forestBattleWeapons'), foods=['forestBattleHoney', 'forestBattleFruits'].map($).filter(Boolean);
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
