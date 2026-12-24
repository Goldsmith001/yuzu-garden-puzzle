// Sacred Dungeon battle interface
const battleDialogue = document.getElementById('battleDialogue');
const battleEffectStatus = document.createElement('p');
battleEffectStatus.id = 'battleEffectStatus';
battleEffectStatus.setAttribute('role', 'status');
battleEffectStatus.style.cssText = 'color:#f5dcad;background:#25202be8;border:1px solid #b69a62;border-radius:6px;padding:8px;font-size:14px;line-height:1.4;margin:8px 0';
battleDialogue.insertAdjacentElement('afterend', battleEffectStatus);

function updateBattle(message = '') {
  const status = YuzuBattle.getStatus();
  document.getElementById('bossHealthFill').style.width =
    `${status.bossHP / status.bossMaxHP * 100}%`;
  document.getElementById('bossHealthText').textContent =
    `${status.bossHP} / ${status.bossMaxHP} HP`;
  document.getElementById('playerHealthFill').style.width =
    `${status.playerHP / status.playerMaxHP * 100}%`;
  document.getElementById('playerHealthText').textContent =
    `${status.playerHP} / ${status.playerMaxHP} HP`;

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
if (status.victory) {

  const victoryMessage = status.dungeon === 2
    ? 'The curse is broken! Shigure remembers us.'
    : 'We did it! Gakuro has fallen. I can feel the darkness leaving the sacred roots!';

  battleDialogue.textContent =
    (message ? message + ' ' : '') + victoryMessage;

  window.dispatchEvent(
    new Event(
      status.dungeon === 2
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

  status.weapons.forEach((weapon, index) => {
    const grade = YuzuItems.grades[weapon.grade];
    if (!grade) return;

    const effect = YuzuEnchantments.describe(YuzuEnchantments.fromWeapon(weapon));
    const button = document.createElement('button');
    button.type = 'button';
    button.style.borderColor = grade.color;
    button.style.color = grade.color;
    button.innerHTML = `
      ⚔️ <br>
      <strong>${grade.weapon}</strong><br>
      Damage: ${grade.damage}<br>
      Uses: ${weapon.uses}/${grade.uses}
    `;
    if (effect) {
      const label = document.createElement('small');
      label.style.cssText = 'display:block;color:#f1d8a6;margin-top:5px;line-height:1.4';
      label.textContent = `${effect.icon} ${effect.label} · ${effect.detail}`;
      button.appendChild(label);
      if (status.battleEffect) {
        button.title = 'This coating replaces the currently active enchantment.';
      }
    }
    button.disabled = status.defeated || status.victory;
    button.addEventListener('click', () => updateBattle(YuzuBattle.attack(index)));
    container.appendChild(button);
  });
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

      updateBattle(YuzuBattle.useHoney(grade));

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
      Heal: +${grade.healing} HP<br>
      ×${count}
    `;
    button.disabled = status.playerHP >= status.playerMaxHP;
    button.addEventListener('click', () => updateBattle(YuzuBattle.heal(name)));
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
