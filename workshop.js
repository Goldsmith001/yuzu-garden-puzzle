// Sacred Workshop — Interface

function createWorkshop(
  game,
  JOURNAL_KEY,
  renderJournalInventory
) {

  'use strict';

  const $ = id => document.getElementById(id);

  // The workshop owns its navigation and success events. Trigger directly
  // instead of relying on the journal's delegated page-click observer.
  function workshopSound(name) {
    if (typeof YuzuGameSFX !== 'undefined') YuzuGameSFX.play(name);
  }

  // =============================================
  // SACRED WORKSHOP
  // =============================================
function craftWorkshopRecipe(recipeId) {

  const status = $('workshopStatus');

  const result = YuzuCrafting.craft(
    game.journalData,
    recipeId
  );

  if (!result.success) {
    status.textContent = result.message;
    return;
  }

  try {

    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify(result.journal)
    );

    game.journalData = result.journal;

  } catch (error) {

    console.error('Crafting save failed:', error);

    status.textContent =
      'Crafting failed. No ingredients were consumed.';

    return;
  }

  workshopSound('hammer');
  renderJournalInventory();

  status.textContent = result.message;

}

  // Fusion keeps its selected grade while the journal is refreshed.
  let workshopView = 'recipes';
  let recipeCategory = 'Cooking';
  let fusionGrade = 'common';
  let lastFusionReward = null;

  function renderFusionCauldron(container, createSlot, createOperator) {
    const section = document.createElement('div');
    section.className = 'workshop-group fusion-cauldron';

    const heading = document.createElement('h4');
    heading.textContent = '⚗️ Sacred Fusion Cauldron';
    section.appendChild(heading);
    container.appendChild(section);

    if (typeof YuzuCrafting.fusionOptions !== 'function' ||
        typeof YuzuCrafting.fuse !== 'function') {
      const notice = document.createElement('p');
      notice.textContent = 'Update crafting.js and refresh to unlock fusion.';
      section.appendChild(notice);
      return;
    }

    const instructions = document.createElement('p');
    instructions.className = 'fusion-description';
   instructions.textContent =
  'Combine three ingredients of the same grade to receive one random higher-grade item. Use arrows, shurikens, fish, carrots, raw or cooked mushrooms, Yuzu fruits, honey, light sources or full-durability, uncoated weapons. Carrots are common only; Legendary items cannot be upgraded.';
    section.appendChild(instructions);

    const gradeLabel = document.createElement('label');
    gradeLabel.className = 'fusion-grade-label';
    gradeLabel.textContent = 'Ingredient grade';
    const gradeSelect = document.createElement('select');
    gradeSelect.className = 'fusion-select';
    gradeSelect.setAttribute('aria-label', 'Ingredient grade');
    for (const grade of Object.keys(YuzuItems.grades)) {
      if (!YuzuCrafting.fusionOptions(game.journalData, grade)) continue;
      const option = document.createElement('option');
      option.value = grade;
      option.textContent = grade[0].toUpperCase() + grade.slice(1);
      gradeSelect.appendChild(option);
    }
    gradeSelect.value = fusionGrade;
    gradeLabel.appendChild(gradeSelect);
    section.appendChild(gradeLabel);

    const body = document.createElement('div');
    body.className = 'fusion-body';
    section.appendChild(body);

    function drawGrade() {
      body.replaceChildren();
      const options = YuzuCrafting.fusionOptions(game.journalData, fusionGrade);
      if (!options) return;

      const types = options.names;
      const fishTypes = Object.keys(types).filter(type => type === 'fish' || type.startsWith('fish:'));
      const fishNotice = document.createElement('p');
      fishNotice.className = 'fusion-description';
      const fishOwned = fishTypes.reduce((sum, type) => sum + options.owned[type], 0);
      fishNotice.textContent = '🐟 Fish owned for this grade: ' + fishOwned +
        (!YuzuPondFishing.unlocked(game.journalData)
          ? ' · Restore the pond in Haunted Duck V to catch fish.'
          : ' · Choose them in the Pond fish group below.');
      body.appendChild(fishNotice);
      const selection = ['', '', ''];
      const formula = document.createElement('div');
      formula.className = 'workshop-formula fusion-formula';
      const selectors = [];
      const previews = [];

      for (let i = 0; i < 3; i++) {
        if (i > 0) formula.appendChild(createOperator('+'));
        const ingredient = document.createElement('div');
        ingredient.className = 'fusion-ingredient';
        const preview = document.createElement('div');
        preview.className = 'fusion-preview';
        const select = document.createElement('select');
        select.className = 'fusion-select';
        select.setAttribute('aria-label', `Fusion ingredient ${i + 1}`);
        select.addEventListener('change', () => {
          selection[i] = select.value;
          refresh();
        });
        selectors.push(select);
        previews.push(preview);
        ingredient.append(preview, select);
        formula.appendChild(ingredient);
      }

      const resultArrow = createOperator('↓');
      resultArrow.classList.add('fusion-result-arrow');
      formula.appendChild(resultArrow);
      const output = document.createElement('div');
      output.className = 'fusion-output';

      function drawOutput(reward) {
        const resultSlot = createSlot(
          reward ? reward.name : 'Random higher-grade item',
          1
        );
        if (!reward) {
          resultSlot.querySelector('.workshop-slot-icon').textContent = '❔';
          resultSlot.querySelector('.workshop-slot-info').textContent = 'Guaranteed upgrade';
        }
        const resultLabel = document.createElement('small');
        resultLabel.textContent = reward ? 'Last fusion reward' : 'Possible reward';
        output.replaceChildren(resultSlot, resultLabel);
      }
      drawOutput(lastFusionReward);
      formula.appendChild(output);
      body.appendChild(formula);

      const odds = document.createElement('div');
      odds.className = 'fusion-odds';
      for (const chance of options.chances) {
        const line = document.createElement('div');
        line.className = 'fusion-odds-line';
        const label = document.createElement('span');
        label.textContent = chance.grade[0].toUpperCase() + chance.grade.slice(1);
        label.style.color = YuzuItems.grades[chance.grade].color;
        const track = document.createElement('span');
        track.className = 'fusion-odds-track';
        const fill = document.createElement('span');
        fill.style.width = `${chance.chance}%`;
        fill.style.backgroundColor = YuzuItems.grades[chance.grade].color;
        track.appendChild(fill);
        const value = document.createElement('strong');
        value.textContent = `${chance.chance}%`;
        line.append(label, track, value);
        odds.appendChild(line);
      }
      body.appendChild(odds);

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'workshop-craft fusion-button';
      button.textContent = 'Fuse three items';
      const status = document.createElement('p');
      status.className = 'fusion-status';
      status.setAttribute('role', 'status');
      body.append(button, status);

      function refresh() {
        for (let i = 0; i < selectors.length; i++) {
          const select = selectors[i];
          select.replaceChildren();

          const placeholder = document.createElement('option');
          placeholder.value = '';
          placeholder.textContent = 'Select item';
          select.appendChild(placeholder);

          const fishGroup = document.createElement('optgroup');
          fishGroup.label = '🐟 Pond fish';
          const ammoGroup = document.createElement('optgroup');
          ammoGroup.label = 'Ranged ammunition';
          const otherGroup = document.createElement('optgroup');
          otherGroup.label = 'Other ingredients';
          for (const [type, name] of Object.entries(types)) {
            const elsewhere = selection.filter((value, j) => j !== i && value === type).length;
            const available = options.owned[type] - elsewhere;
            const option = document.createElement('option');
            const isFish = type === 'fish' || type.startsWith('fish:');
            option.value = type;
            option.textContent = `${name} (${Math.max(0, available)})`;
            option.disabled = available <= 0;
            (isFish ? fishGroup : YuzuRanged.types.includes(type) ? ammoGroup : otherGroup).appendChild(option);
          }
          if (fishGroup.children.length) select.appendChild(fishGroup);
          if (ammoGroup.children.length) select.appendChild(ammoGroup);
          if (otherGroup.children.length) select.appendChild(otherGroup);
          select.value = selection[i];

          const preview = previews[i];
          if (selection[i]) {
            preview.replaceChildren(createSlot(types[selection[i]], 1, options.owned[selection[i]]));
          } else {
            const empty = createSlot('Empty slot', 1);
            empty.classList.remove('result');
            empty.querySelector('.workshop-slot-icon').textContent = '+';
            empty.querySelector('.workshop-slot-quantity').textContent = '';
            preview.replaceChildren(empty);
          }
        }
        const selected = selection.filter(Boolean).length;
        if (selected) lastFusionReward = null;
        drawOutput(lastFusionReward);
        button.disabled = selected !== 3;
        status.textContent = selected === 3
          ? 'Ready to fuse. Your three selected ingredients will be consumed.'
          : `${selected}/3 ingredients selected`;
      }

      button.addEventListener('click', () => {
        if (selection.some(value => !value)) return;
        const amounts = Object.fromEntries(
  Object.keys(types).map(type => [type, 0])
);
        for (const type of selection) amounts[type]++;
        const result = YuzuCrafting.fuse(game.journalData, fusionGrade, amounts);

        if (!result.success) {
          status.textContent = result.message;
          return;
        }
        try {
          localStorage.setItem(JOURNAL_KEY, JSON.stringify(result.journal));
          game.journalData = result.journal;
        } catch (error) {
          console.error('Fusion save failed:', error);
          status.textContent = 'Fusion could not be saved. No ingredients were consumed.';
          return;
        }
        lastFusionReward = result.reward;
        workshopSound('hammer');
        renderJournalInventory();
        $('workshopStatus').textContent = result.message;
      });

      refresh();
    }

    gradeSelect.addEventListener('change', () => {
      fusionGrade = gradeSelect.value;
      lastFusionReward = null;
      drawGrade();
    });
    drawGrade();
  }

  function renderEnchantments(container, createSlot, createOperator) {
    const section = document.createElement('div');
    section.className = 'workshop-group fusion-cauldron enchantment-panel';
    const heading = document.createElement('h4');
    heading.textContent = '✨ Weapon Enchantments';
    const description = document.createElement('p');
    description.className = 'fusion-description';
    description.textContent = 'Apply one ingredient to a usable, uncoated weapon. The coating activates on its next attack. A new coating replaces the active effect; effects never stack.';
    section.append(heading, description);
    container.appendChild(section);

    const stacks = YuzuCrafting.getWeaponStacks(game.journalData.weapons)
      .filter(stack => !stack.coating && Number.isSafeInteger(stack.uses) && stack.uses > 0);
    const materials = YuzuEnchantments.ingredients(game.journalData);

    function makeSelect(labelText) {
      const label = document.createElement('label');
      label.className = 'fusion-grade-label enchantment-label';
      label.textContent = labelText;
      const select = document.createElement('select');
      select.className = 'fusion-select';
      select.setAttribute('aria-label', labelText);
      const placeholder = document.createElement('option');
      placeholder.value = '';
      placeholder.textContent = 'Choose ' + labelText.toLowerCase();
      select.appendChild(placeholder);
      label.appendChild(select);
      section.appendChild(label);
      return select;
    }
    const weapons = makeSelect('Weapon');
    for (const stack of stacks) {
      const option = document.createElement('option');
      const grade = YuzuItems.grades[stack.grade];
      option.value = String(stack.indices[0]);
      option.textContent = `${grade.weapon} · ${stack.uses}/${grade.uses} uses · ×${stack.count}`;
      weapons.appendChild(option);
    }

    const ingredients = makeSelect('Coating ingredient');
    materials.forEach((material, i) => {
      const info = YuzuEnchantments.describe(material.coating);
      const option = document.createElement('option');
      option.value = String(i);
      option.textContent = `${info.icon} ${material.name} → ${info.name} (×${material.owned})`;
      option.disabled = material.owned < 1;
      ingredients.appendChild(option);
    });

    const formula = document.createElement('div');
    formula.className = 'workshop-formula enchantment-formula';
    const details = document.createElement('p');
    details.className = 'fusion-status';
    details.setAttribute('role', 'status');
    const apply = document.createElement('button');
    apply.type = 'button';
    apply.className = 'workshop-craft';
    apply.textContent = 'Enchant weapon';
    section.append(formula, details, apply);

    function refresh() {
      const stack = weapons.value === '' ? null : stacks.find(s => s.indices[0] === Number(weapons.value));
      const material = ingredients.value === '' ? null : materials[Number(ingredients.value)];
      const weaponName = stack ? YuzuItems.grades[stack.grade].weapon : 'Choose weapon';
      const info = material ? YuzuEnchantments.describe(material.coating) : null;
      const weaponSlot = createSlot(weaponName, 1, stack?.count ?? 0);
      const ingredientSlot = createSlot(material?.name || 'Choose ingredient', 1, material?.owned ?? 0);
      const resultSlot = createSlot(stack && info ? weaponName : 'Enchanted weapon', 1);
      const resultInfo = resultSlot.querySelector('.workshop-slot-info');
      if (info) {
        resultSlot.querySelector('.workshop-slot-icon').textContent = info.icon;
        resultInfo.textContent = info.detail;
        resultSlot.querySelector('.workshop-slot-name').textContent = info.label + (stack ? ' ' + weaponName : '');
      }
      formula.replaceChildren(weaponSlot, createOperator('+'), ingredientSlot, createOperator('='), resultSlot);
      apply.disabled = !stack || !material || material.owned < 1;
      details.textContent = !stacks.length ? 'No uncoated weapons available.' :
        info ? `${info.label}: ${info.detail}. Activates on the next attack.` :
        'Choose a weapon and a coating ingredient.';
    }

    weapons.addEventListener('change', refresh);
    ingredients.addEventListener('change', refresh);
    apply.addEventListener('click', () => {
      if (apply.disabled) return;
      const material = materials[Number(ingredients.value)];
      const result = YuzuEnchantments.apply(game.journalData, Number(weapons.value), material.coating);
      if (!result.success) {
        details.textContent = result.message;
        return;
      }
      try {
        localStorage.setItem(JOURNAL_KEY, JSON.stringify(result.journal));
        game.journalData = result.journal;
      } catch (error) {
        console.error('Enchantment save failed:', error);
        details.textContent = 'Could not save. No ingredient was consumed.';
        return;
      }
      workshopSound('hammer');
      renderJournalInventory();
      $('workshopStatus').textContent = result.message;
      const currentDetails = $('workshopRecipes').querySelector('.enchantment-panel .fusion-status');
      if (currentDetails) currentDetails.textContent = result.message;
    });
    refresh();
  }

function renderWorkshop() {

  const container = $('workshopRecipes');

  if (!container) return;

  container.replaceChildren();

  const recipes = YuzuCrafting.list(game.journalData);

  // Separate views: only the selected workshop is visible.
  const switcher = document.createElement('div');
  switcher.className = 'workshop-switcher';

  const recipesButton = document.createElement('button');
  recipesButton.type = 'button';
  recipesButton.textContent = '⚒️ Recipes';

  const fusionButton = document.createElement('button');
  fusionButton.type = 'button';
  fusionButton.textContent = '⚗️ Fusion Cauldron';

  const enchantButton = document.createElement('button');
  enchantButton.type = 'button';
  enchantButton.textContent = '✨ Enchantments';
  switcher.classList.add('workshop-switcher-three');
  switcher.append(recipesButton, fusionButton, enchantButton);

  const recipesView = document.createElement('div');
  recipesView.className = 'workshop-view';
  const fusionView = document.createElement('div');
  fusionView.className = 'workshop-view';
  const enchantView = document.createElement('div');
  enchantView.className = 'workshop-view';

  const navigation = document.createElement('div');
  navigation.className = 'workshop-navigation';
  const recipeSwitcher = document.createElement('div');
  recipeSwitcher.className = 'workshop-recipe-switcher';
  recipeSwitcher.setAttribute('role', 'group');
  recipeSwitcher.setAttribute('aria-label', 'Recipe categories');
  navigation.append(switcher, recipeSwitcher);
  container.append(navigation, recipesView, fusionView, enchantView);

  function switchWorkshopView(view, scroll = false) {
    if (scroll && view !== workshopView) workshopSound('page');
    workshopView = view;
    recipeSwitcher.hidden = view !== 'recipes';
    const entries = [
      ['recipes', recipesView, recipesButton],
      ['fusion', fusionView, fusionButton],
      ['enchant', enchantView, enchantButton]
    ];
    for (const [key, panel, button] of entries) {
      const selected = view === key;
      panel.hidden = !selected;
      button.setAttribute('aria-pressed', String(selected));
      button.classList.toggle('active', selected);
    }

    if (scroll) {
      container.scrollIntoView({ block: 'start', inline: 'nearest' });
      const journal = $('gardenJournal');
      if (journal) journal.scrollLeft = 0;
    }
  }

  recipesButton.addEventListener('click', () => switchWorkshopView('recipes', true));
  fusionButton.addEventListener('click', () => switchWorkshopView('fusion', true));
  enchantButton.addEventListener('click', () => switchWorkshopView('enchant', true));


// Find the correct item icon, color and information
function getItemVisual(name) {
    for (const type of YuzuRanged.types) {
      for (const grade of YuzuRanged.grades) {
        const ammo = YuzuRanged.ammo(type, grade);
        if (name === ammo.name) return {icon: ammo.icon, color: ammo.color, info: ammo.damage + ' base DMG · No retaliation'};
      }
    }
    for (const fish of Object.values(YuzuPondFishing.fish)) {
      if (name === fish.name) {
        return {
          icon: '🐟',
          image: fish.image,
          color: fish.color,
          info: '+' + fish.healing + ' HP'
        };
      }
    }

    for (const item of Object.values(YuzuItems.honey)) {
        if (name === 'Carrot') {
    return {
      icon: '🥕',
      color: '#BFBFBF',
      info: 'Common ingredient'
    };
  }

  if (name === item.name) {

    return {
      icon: '🍯',
      color: item.color,
      info: `-${Math.round(item.reduction * 100)}% DMG · ${item.turns} turns`
    };

  }
}

    for (const [rarity, grade] of Object.entries(YuzuItems.grades)) {
      if (name === grade.fruit) {
        return {
          icon: '🍋',
          color: grade.color,
          info: `+${grade.healing} HP · ${YuzuStamina.describeFruit(rarity)}`
        };
      }
    }

    for (const light of
      Object.values(YuzuItems.lightSources)) {

      if (name === light.name) {
        return {
          icon: light.icon,
          color: light.color,
          info: `${light.minutes} min`
        };
      }
    }

    for (const mushroom of
      Object.values(YuzuItems.mushrooms)) {

      if (name === `Cooked ${mushroom.name}`) {
        return {
          icon: '🍲',
          color: mushroom.color,
          info: `+${mushroom.cookedHealing} HP`
        };
      }

      if (name === mushroom.name) {
        return {
          icon: '🍄',
          color: mushroom.color,
          info: ''
        };
      }
    }

    for (const grade of
      Object.values(YuzuItems.grades)) {

      if (name.startsWith(grade.weapon)) {
        return {
          icon: '🗡️',
          color: grade.color,
          info: `${grade.damage} DMG · ${grade.uses} uses`
        };
      }
    }

    return {
      icon: '✨',
      color: '#B69A62',
      info: ''
    };
  }

  // Create an individual crafting slot

  function createSlot(name, amount, owned = null) {

    const visual = getItemVisual(name);

    const slot = document.createElement('div');

    slot.className = 'workshop-slot';

    slot.style.setProperty(
      '--slot-color',
      visual.color
    );

    const isResult = owned === null;

    if (isResult) {
      slot.classList.add('result');
    } else if (owned < amount) {
      slot.classList.add('missing');
    }

    const icon = document.createElement('span');
    icon.className = 'workshop-slot-icon';
if (visual.image) {
  const image = document.createElement('img');
  image.src = visual.image;
  image.alt = '';
  image.style.cssText =
    'width:100%;height:100%;object-fit:contain;display:block';
  icon.appendChild(image);
} else {
  icon.textContent = visual.icon;
}
    const quantity = document.createElement('strong');
    quantity.className = 'workshop-slot-quantity';
    quantity.textContent = `×${amount}`;

    const label = document.createElement('span');
    label.className = 'workshop-slot-name';
    label.textContent = name;

    const info = document.createElement('small');
    info.className = 'workshop-slot-info';

    info.textContent = isResult
      ? visual.info
      : `Owned: ${owned}`;
   YuzuItemArt.paint(icon, name, 48);
    slot.append(icon, quantity, label, info);

    return slot;
  }

  // Mathematical symbols between slots

  function createOperator(symbol) {

    const operator = document.createElement('span');

    operator.className = 'workshop-operator';
    operator.textContent = symbol;

    return operator;
  }

  const groups = [
    { key: 'Cooking', category: 'Cooking', label: '🔥 Cooking' },
    { key: 'Lights', category: 'Lights', label: '🏮 Lanterns' },
    { key: 'Weapons', category: 'Weapons', label: '⚔️ Swords' },
    { key: 'Arrows', category: 'Ammunition', type: 'arrows', label: '🏹 Arrows' },
    { key: 'Shurikens', category: 'Ammunition', type: 'shurikens', label: '✦ Shurikens' },
    { key: 'Fruits', category: 'Fruits', label: '🍋 Fruits' },
    { key: 'Honey', category: 'Honey', label: '🍯 Honey' }
  ];
  const categoryButtons = new Map();

  function selectRecipeCategory(key, scroll = false) {
    const group = groups.find(entry => entry.key === key);
    if (!group || (scroll && key === recipeCategory)) return;
    if (scroll) workshopSound('page');
    recipeCategory = key;
    for (const [id, button] of categoryButtons) {
      button.classList.toggle('active', id === key);
      button.setAttribute('aria-pressed', String(id === key));
    }

    const section = document.createElement('div');
    section.className = 'workshop-group';
    section.setAttribute('aria-label', group.label);
    const groupRecipes = recipes.filter(recipe =>
      recipe.category === group.category &&
      (!group.type || recipe.type === group.type)
    );

    for (const recipe of groupRecipes) {

      const row = document.createElement('div');
      row.className = 'workshop-recipe';

      const formula = document.createElement('div');
      formula.className = 'workshop-formula';

      recipe.ingredients.forEach((ingredient, index) => {

        if (index > 0) {
          formula.appendChild(createOperator('+'));
        }

        formula.appendChild(
          createSlot(
            ingredient.name,
            ingredient.amount,
            ingredient.owned
          )
        );
      });

      formula.appendChild(createOperator('='));

      formula.appendChild(
        createSlot(
          recipe.name,
          recipe.output || '1–5'
        )
      );

      const button = document.createElement('button');

      button.type = 'button';
      button.className = 'workshop-craft';
      button.disabled = !recipe.available;

      button.textContent = recipe.output > 1
        ? `Craft ×${recipe.output}`
        : 'Craft';

      button.addEventListener('click', () => {
        craftWorkshopRecipe(recipe.id);
      });

      row.append(formula, button);

      if (!recipe.available && recipe.reason) {

        const reason = document.createElement('small');

        reason.className = 'workshop-reason';
        reason.textContent = recipe.reason;

        row.appendChild(reason);
      }

      section.appendChild(row);
    }

    if (!groupRecipes.length) {
      const empty = document.createElement('p');
      empty.textContent = 'No recipes in this category.';
      section.appendChild(empty);
    }
    recipesView.replaceChildren(section);
    if (scroll) container.scrollIntoView({ block: 'start', inline: 'nearest' });
  }

  for (const group of groups) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = group.label;
    button.addEventListener('click', () => selectRecipeCategory(group.key, true));
    categoryButtons.set(group.key, button);
    recipeSwitcher.appendChild(button);
  }
  selectRecipeCategory(recipeCategory);

  renderFusionCauldron(fusionView, createSlot, createOperator);
  renderEnchantments(enchantView, createSlot, createOperator);
  switchWorkshopView(workshopView);
}

  // Public interface

  return renderWorkshop;
}
