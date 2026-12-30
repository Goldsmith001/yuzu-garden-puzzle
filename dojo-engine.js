// Sacred Training Hall: daily practice is independent of boss combat.
const YuzuDojo = (() => {
  const KEY = 'yuzuyuGardenJournal';
  const MAX_HP = 100;
  const FIRST_HP = 25;
  const pool = ['weapon', 'fruit', 'mushroom', 'candle'];
  const dropPool = ['weapon', 'mushroom', 'candle'];

  function localDay(date = new Date()) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0')].join('-');
  }
  const int = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;
  function normalize(saved, day = localDay()) {
    const s = saved && typeof saved === 'object' ? saved : {};
    const validDate = typeof s.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.date);
    const date = validDate ? s.date : day;
    const reset = day > date;
    const hp = reset || !validDate || !Number.isSafeInteger(s.hp) ? MAX_HP : Math.max(0, Math.min(MAX_HP, s.hp));
    const tree = s.treeReward;
    const treeReward = s.firstVictory === true && tree &&
      Number.isSafeInteger(tree.target) && tree.target >= 0 && tree.target <= YuzuTree.MAX_TOTAL_HP &&
      Number.isSafeInteger(tree.amount) && tree.amount >= 0 && tree.amount <= FIRST_HP && tree.amount <= tree.target
      ? { target: tree.target, amount: tree.amount, applied: tree.applied === true } : null;
    return {
      date: reset ? day : date, hp,
      firstVictory: s.firstVictory === true,
      storySeen: s.firstVictory === true && s.storySeen === true,
      treeReward,
      knightUnlocked: s.knightUnlocked === true,
      knightSeen: s.knightUnlocked === true && s.knightSeen === true,
      pending: Object.fromEntries(pool.map(type => [type, int(s.pending?.[type])])),
      lastRewards: reset ? [] : Array.isArray(s.lastRewards)
        ? s.lastRewards.filter(type => pool.includes(type)).slice(0, 3) : [],
      lastRangedRewards: reset ? YuzuRanged.normalizeLoot() : YuzuRanged.normalizeLoot(s.lastRangedRewards),
      active: reset || hp === 0 ? null : YuzuEnchantments.normalizeActive(s.active),
      usedCoatings: reset ? [] : Array.isArray(s.usedCoatings)
        ? [...new Set(s.usedCoatings.filter(key => typeof key === 'string' && key.length <= 160))].slice(0, 60) : []
    };
  }
  function read() {
    const journal = JSON.parse(localStorage.getItem(KEY)) || {};
    journal.dojoTraining = normalize(journal.dojoTraining);
    return journal;
  }
  function save(journal) {
    localStorage.setItem(KEY, JSON.stringify(journal));
  }
  function itemName(type) {
    if (type === 'weapon') return YuzuItems.grades.common.weapon;
    if (type === 'fruit') return YuzuItems.grades.common.fruit;
    if (type === 'mushroom') return YuzuItems.mushrooms.common.name;
    return YuzuItems.lightSources.candle.name;
  }
  function grantPending(journal) {
    const pending = journal.dojoTraining.pending;
    journal.weapons = Array.isArray(journal.weapons) ? journal.weapons : [];
    journal.fruits = { ...journal.fruits };
    journal.lights = { ...journal.lights };
    journal.mushrooms = YuzuItems.normalizeMushrooms(journal.mushrooms);
    const caps = YuzuItems.inventoryCaps;
    const limits = {
      weapon: Math.max(0, caps.weapons - journal.weapons.length),
      fruit: Math.max(0, caps.fruits - int(journal.fruits.common)),
      mushroom: Math.max(0, 99 - int(journal.mushrooms.common)),
      candle: Math.max(0, caps.lights - int(journal.lights.candle))
    };
    const granted = [];
    for (const type of pool) {
      const amount = Math.min(pending[type], limits[type]);
      if (!amount) continue;
      if (type === 'weapon') {
        for (let i = 0; i < amount; i++) journal.weapons.push({grade:'common',uses:YuzuItems.grades.common.uses});
      } else if (type === 'fruit') journal.fruits.common = int(journal.fruits.common) + amount;
      else if (type === 'mushroom') journal.mushrooms.common += amount;
      else journal.lights.candle = int(journal.lights.candle) + amount;
      pending[type] -= amount;
      granted.push(`${amount} × ${itemName(type)}`);
    }
    return granted;
  }
  // Persist the reward's absolute HP target before applying it, so a reload
  // between the two localStorage writes cannot grant the same HP twice.
  function settleTreeReward() {
    const journal = read();
    const reward = journal.dojoTraining.treeReward;
    if (!reward || reward.applied) return false;
    const remaining = Math.max(0, reward.target - YuzuTree.readHP());
    if (remaining > 0) YuzuTree.restoreAmount(remaining);
    if (YuzuTree.readHP() < reward.target) return false;
    reward.applied = true;
    journal.hp = int(journal.hp) + reward.amount;
    save(journal);
    return true;
  }
  function getStatus() {
    const journal = read();
    return { ...journal.dojoTraining, weapons: Array.isArray(journal.weapons) ? journal.weapons : [],
      pendingCount: Object.values(journal.dojoTraining.pending).reduce((a,b)=>a+b,0) };
  }
  function weaponKey(index, weapon) {
    return JSON.stringify([index, weapon.grade, weapon.uses, YuzuEnchantments.fromWeapon(weapon)]);
  }
    function attack(index = -1) {
    const journal = read();
    if (journal.guardianTrial) return { success:false, message:'Finish the active Guardian Trial first.' };
    const d = journal.dojoTraining;
    if (d.hp === 0) return { success: false, message: 'Training complete. Come back tomorrow.' };

    // Free practice sword is not an inventory item and cannot be taken away.
    const ranged=YuzuRanged.isToken(index);
    let messages;
    if(ranged){
      const shot=YuzuRanged.consume(journal,index);
      if(!shot)return {success:false,message:'No usable ranged weapon or ammunition.'};
      const damage=Math.min(d.hp,shot.damage);d.hp-=damage;
      messages=[shot.name+' dealt '+damage+' damage!'];
    }else{
    const practice = index === -1;
    const weapon = practice ? null : journal.weapons?.[index];
    if (!practice && (!Number.isSafeInteger(index) || index < 0 || !weapon ||
        !Object.hasOwn(YuzuItems.grades, weapon.grade) || !Number.isSafeInteger(weapon.uses) || weapon.uses < 1)) {
      return { success: false, message: 'Choose a usable weapon.' };
    }
    const base = YuzuStamina.strike(journal, practice ? 5 : YuzuEnchantments.weaponDamage(weapon));
    const damage = Math.min(d.hp, base);
    d.hp -= damage;
    messages = [`${damage} damage!`];
    const coating = YuzuEnchantments.attackCoating(weapon);
    if (!practice && coating) {
      const key = weaponKey(index, weapon);
      if (!d.usedCoatings.includes(key) && d.usedCoatings.length < 60) {
        const info = YuzuEnchantments.describe(coating);
        d.active = { ...coating, remaining: info.turns };
        d.usedCoatings.push(key);
        messages.push(`${info.icon} ${info.name} activated (practice).`);
      }
    }
    if (d.active) {
      const info = YuzuEnchantments.describe(d.active);
      if (info.type === 'oil') {
        messages.push(`${info.icon} Simulated healing: +${info.amount} HP.`);
      } else {
        const bonus = Math.min(d.hp, info.amount);
        d.hp -= bonus;
        if (bonus) messages.push(`${info.icon} +${bonus} ${info.name.toLowerCase()} damage.`);
      }
      d.active.remaining--;
      if (d.active.remaining === 0) d.active = null;
    }

    } // melee practice
    let victory = false;
    if (d.hp === 0) {
      victory = true;
      // The story takes place in the morning, irrespective of the device clock.
      // Persist eligibility together with the actual daily victory.
      if (!d.knightUnlocked && journal.bossHP === 0 &&
          YuzuTree.getProgress().level >= 2) {
        d.knightUnlocked = true;
      }
      d.active = null;
      d.lastRewards = Array.from(
  { length: 3 },
  () => dropPool[Math.floor(Math.random() * dropPool.length)]
);
      for (const type of d.lastRewards) d.pending[type] = Math.min(Number.MAX_SAFE_INTEGER, d.pending[type] + 1);
      const granted = grantPending(journal);
      d.lastRangedRewards=YuzuRanged.normalizeLoot();
      for(const type of YuzuRanged.types){
        const bonus=YuzuRanged.roll(journal,type,0.2,3);
        if(bonus?.count){
          d.lastRangedRewards[type][bonus.grade]+=bonus.count;
          granted.push(YuzuRanged.rewardLabel(bonus));
        }
      }
      messages.push(`Training complete! ${granted.length ? 'Received: ' + granted.join(', ') : ''}`.trim());
      if (Object.values(d.pending).some(n => n > 0)) messages.push('Unclaimed rewards are saved until you make inventory space.');
      if (!d.firstVictory) {
        const before = YuzuTree.readHP();
        const target = Math.min(YuzuTree.MAX_TOTAL_HP, before + FIRST_HP);
        d.firstVictory = true;
        d.treeReward = { target, amount: target - before, applied: false };
      }
    }

    try {
      save(journal);
    } catch (error) {
      console.error('Training save failed:', error);
      return { success: false, message: 'Training progress could not be saved.' };
    }
    if (victory) {
      try { settleTreeReward(); }
      catch (error) { console.error('Tree reward pending:', error); }
    }
    return { success: true, victory, message: messages.join(' ') };
  }
    function claimPending() {
    const journal = read();
    if (journal.guardianTrial) return 'Finish the active Guardian Trial first.';
    const granted = grantPending(journal);
    if (!granted.length) return 'No room for remaining rewards.';
    save(journal);
    return 'Received: ' + granted.join(', ');
  }
  function finishStory() {
    const journal = read();
    if (!journal.dojoTraining.firstVictory) return false;
    journal.dojoTraining.storySeen = true;
    save(journal);
    return true;
  }
  const story = [
    { title: 'A Familiar Presence', image: 'assets/dojo/victory-essence.webp', speaker: '',
      text: 'After the final strike, the training hall fell silent. {playerName} felt a strange warmth upon their shoulder. A familiar presence was standing behind them. A faint whisper echoed within their mind.\n\n“Let it return home…”\n\nYuzuyu’s translucent figure appeared beside them. Her lips never moved. Golden light burst from the wooden dummy and rushed outside.' },
    { title: 'A Fragment Restored', image: 'assets/dojo/victory-tree.webp', speaker: 'Koharu',
      text: '{playerName}! Come quickly! Look at the roots!\n\nThe golden essence gathered around the Sacred Yuzu Tree. Tiny green shoots emerged from its damaged roots. {playerName} turned towards Yuzuyu. She smiled quietly before slowly fading away.\n\nPerhaps even the smallest fragments of her power can bring our garden back to life.' }
  ];
  function storyPages() { return story.map(page => ({...page})); }

  function finishKnightStory() {
    const journal = read();
    if (!journal.dojoTraining.knightUnlocked) return false;
    journal.dojoTraining.knightSeen = true;
    save(journal);
    return true;
  }
  const knightScenes = [
    {
      title: 'A Rider on the Horizon',
      image: 'assets/story/shining-knight/01-rider-on-the-horizon.webp',
      speaker: 'Narrator',
      text: 'It was a peaceful morning at the Sacred Yuzu Garden. After {playerName} finished the daily training, Koharu stepped outside to enjoy the fresh coastal air. The tree had begun to awaken, and Gakuro was no longer a threat.\n\nSomething flashed along the distant road. A lone rider was approaching on a magnificent white horse.'
    },
    {
      title: 'A Rider on the Horizon',
      image: 'assets/story/shining-knight/01-rider-on-the-horizon.webp',
      speaker: 'Koharu',
      text: 'Is that… a horse? Look, {playerName}! That armour is practically shining in the sunlight. We certainly aren’t expecting any visitors today…'
    },
    {
      title: 'The Shining Knight',
      image: 'assets/story/shining-knight/02-shining-knight.webp',
      speaker: 'Alaric',
      text: 'Greetings, maiden of this sacred land! I am Sir Alaric of the Radiant Order, servant of the Eternal Light and sworn enemy of all creatures that dwell in darkness!'
    },
    {
      title: 'The Shining Knight',
      image: 'assets/story/shining-knight/02-shining-knight.webp',
      speaker: 'Koharu',
      text: 'Um… welcome? I’m Koharu, the caretaker of this shrine.'
    },
    {
      title: 'The Shining Knight',
      image: 'assets/story/shining-knight/02-shining-knight.webp',
      speaker: 'Alaric',
      text: 'Excellent! Then you are precisely the person I seek. I bear a letter of great importance. Allow me to read it aloud!'
    },
    {
      title: 'The Sacred Decree',
      image: 'assets/story/shining-knight/03-sacred-decree.webp',
      speaker: 'Alaric',
      text: 'By decree of Grand Master Aurelius of the Radiant Order. Reports of ancient beasts and unnatural darkness have reached our sacred halls. In the name of the Lord of Eternal Light, this land shall be cleansed of all evil forces.'
    },
    {
      title: 'The Sacred Decree',
      image: 'assets/story/shining-knight/03-sacred-decree.webp',
      speaker: 'Alaric',
      text: 'May our lance bring peace to this place, and may the light guide those who have lost their way. From this day forward, the caretaker of the local shrine is hereby obligated to provide accommodation, nourishment and necessary assistance to Sir Alaric of the Radiant Order until his sacred duty is fulfilled.'
    },
    {
      title: 'The Sacred Decree',
      image: 'assets/story/shining-knight/03-sacred-decree.webp',
      speaker: 'Alaric',
      text: 'May the Eternal Light bless your cooperation! A most generous arrangement, wouldn’t you agree?'
    },
    {
      title: 'An Uninvited Resident',
      image: 'assets/story/shining-knight/04-uninvited-resident.webp',
      speaker: 'Koharu',
      text: 'Wait. Accommodation? And nourishment? Until your duty is fulfilled? How long do you expect that to take?'
    },
    {
      title: 'An Uninvited Resident',
      image: 'assets/story/shining-knight/04-uninvited-resident.webp',
      speaker: 'Alaric',
      text: 'With divine guidance and my exceptional abilities, I imagine no more than a few days!'
    },
    {
      title: 'An Uninvited Resident',
      image: 'assets/story/shining-knight/04-uninvited-resident.webp',
      speaker: 'Koharu',
      text: 'A few days?! Then why have you brought enough luggage to furnish an entire house?'
    },
    {
      title: 'An Uninvited Resident',
      image: 'assets/story/shining-knight/04-uninvited-resident.webp',
      speaker: 'Alaric',
      text: 'Naturally! These are merely my essential belongings!'
    },
    {
      title: 'An Uninvited Resident',
      image: 'assets/story/shining-knight/04-uninvited-resident.webp',
      speaker: 'Narrator',
      text: 'The horse let out an exhausted sigh. Koharu looked helplessly at {playerName}.\n\n“May the gods give me strength…”'
    }
  ];
  function knightStoryPages() { return knightScenes.map(page => ({...page})); }

  return { MAX_HP, localDay, normalize, getStatus, attack, claimPending, settleTreeReward, finishStory, storyPages, finishKnightStory, knightStoryPages, itemName };
})();
