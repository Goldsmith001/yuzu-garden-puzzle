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

  renderCombatInventory(status);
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

function renderCombatInventory(status) {
  const weapons = document.getElementById('battleWeapons');
  const originals = [weapons, document.getElementById('battleHoney'), document.getElementById('battleFruits')];
  const strip = YuzuCombatStrip.mount(weapons, originals);
  strip.set(YuzuCombatStrip.standard(status,YuzuBattle,(fn,kind='auto')=>updateBattle(YuzuCombatFeedback.perform(fn,kind))));
}

document.getElementById('retreatBattle').addEventListener('click', () => {
  window.location.href = 'garden.html';
});
window.addEventListener('storage', event => {
  if (event.key === 'yuzuyuGardenJournal') updateBattle();
});
updateBattle();
