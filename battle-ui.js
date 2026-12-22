// Sacred Dungeon battle interface

const battleDialogue =
  document.getElementById('battleDialogue');

function updateBattle() {
  const status = YuzuBattle.getStatus();

  // Boss HP bar

  document.getElementById('bossHealthFill')
    .style.width =
      `${status.bossHP / status.bossMaxHP * 100}%`;

  document.getElementById('bossHealthText')
    .textContent =
      `${status.bossHP} / ${status.bossMaxHP} HP`;

  // Player HP bar

  document.getElementById('playerHealthFill')
    .style.width =
      `${status.playerHP / status.playerMaxHP * 100}%`;

  document.getElementById('playerHealthText')
    .textContent =
      `${status.playerHP} / ${status.playerMaxHP} HP`;

  renderBattleWeapons(status);
  renderBattleFruits(status);

  if (status.victory) {
    battleDialogue.textContent =
      'We did it! Gakuro has fallen. ' +
      'I can feel the darkness leaving the sacred roots!';
    window.dispatchEvent(new Event('gakuroVictory'));
  } else if (status.defeated) {
    battleDialogue.textContent =
      'Yuzuyu! Please, recover your strength. ' +
      'We cannot continue like this!';
  }
}

// Display available weapons

function renderBattleWeapons(status) {
  const container =
    document.getElementById('battleWeapons');

  container.replaceChildren();

  status.weapons.forEach((weapon, index) => {
    const grade = YuzuItems.grades[weapon.grade];

    if (!grade) return;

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

    button.disabled =
      status.defeated || status.victory;

    button.addEventListener('click', () => {

      battleDialogue.textContent =
        YuzuBattle.attack(index);

      updateBattle();
    });

    container.appendChild(button);
  });

  if (!status.weapons.length) {
    container.textContent =
      'No weapons available.';
  }
}

// Display available healing fruits

function renderBattleFruits(status) {
  const container =
    document.getElementById('battleFruits');

  container.replaceChildren();

  for (const [name, grade] of
    Object.entries(YuzuItems.grades)) {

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

    button.disabled =
      status.playerHP >= status.playerMaxHP;

    button.addEventListener('click', () => {

      battleDialogue.textContent =
        YuzuBattle.heal(name);

      updateBattle();
    });

    container.appendChild(button);
  }

  if (!container.children.length) {
    container.textContent =
      'No healing fruits available.';
  }
}

// Retreat to the garden

document.getElementById('retreatBattle')
  .addEventListener('click', () => {
    window.location.href = 'garden.html';
  });

// Refresh when saved inventory changes

window.addEventListener('storage', event => {
  if (event.key === 'yuzuyuGardenJournal') {
    updateBattle();
  }
});

// Initialize battle

updateBattle();
