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
      dailyVictories: Math.min(Number.MAX_SAFE_INTEGER, Math.max(s.firstVictory===true?1:0,int(s.dailyVictories))),
      puppeteer: normalizePuppet(s.puppeteer),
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
      d.dailyVictories=Math.min(Number.MAX_SAFE_INTEGER,d.dailyVictories+1);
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

  // Midnight Puppet — a separate, persistent one-time encounter.
  const PUPPET_HP=1000, PUPPET_DOLL_HP=50, PUPPET_CRYSTALS=1000, PUPPET_TREE_HP=20;
  const puppetPhases=['locked','intro','battle','victory','complete'];
  const puppetInt=(n,min,max,fallback=min)=>Number.isSafeInteger(n)?Math.max(min,Math.min(max,n)):fallback;
  function normalizePuppet(raw){
    const p=raw&&typeof raw==='object'?raw:{};
    const phase=puppetPhases.includes(p.phase)?p.phase:'locked';
    const won=phase==='victory'||phase==='complete', active=phase==='battle';
    const reward=p.treeReward;
    return {phase,hp:won?0:active?puppetInt(p.hp,1,PUPPET_HP,PUPPET_HP):PUPPET_HP,
      dolls:active&&Array.isArray(p.dolls)?p.dolls.filter(v=>Number.isSafeInteger(v)&&v>0).slice(0,2).map(v=>Math.min(PUPPET_DOLL_HP,v)):[],
      turns:active?puppetInt(p.turns,0,Number.MAX_SAFE_INTEGER-1):0,
      strings:active&&p.strings===true,
      effect:active?YuzuEnchantments.normalizeActive(p.effect):null,
      honey:active?YuzuItems.normalizeHoneyEffect(p.honey):null,
      pending:{weapon:won?puppetInt(p.pending?.weapon,0,1):0,fruit:won?puppetInt(p.pending?.fruit,0,1):0,honey:won?puppetInt(p.pending?.honey,0,1):0},
      treeReward:won&&reward&&Number.isSafeInteger(reward.target)&&reward.target>=0&&reward.target<=YuzuTree.MAX_TOTAL_HP&&
        Number.isSafeInteger(reward.amount)&&reward.amount>=0&&reward.amount<=PUPPET_TREE_HP&&reward.amount<=reward.target?
        {target:reward.target,amount:reward.amount,applied:reward.applied===true}:null};
  }
  const puppetIntro=[
    {title:'Something Moves at Night',image:'assets/story/midnight-puppet/dojo.webp',speaker:'Koharu',text:'{playerName}, something strange happened last night. I heard noises from inside the Dojo. It sounded like someone hammering wood. And look! The training dummy has moved. There are fresh marks on the floor.'},
    {title:'Something Moves at Night',image:'assets/story/midnight-puppet/dojo.webp',speaker:'Koharu',text:'Nobody was supposed to be here last night. Let’s hide inside the Dojo tonight and find out what’s happening.'},
    {title:'The Midnight Mystery',image:'assets/story/midnight-puppet/dojo.webp',speaker:'Narrator',text:'At midnight, the hammering began again. A strange light surrounded the dummy as its wooden limbs came to life.'},
    {title:'The Midnight Mystery',image:'assets/story/midnight-puppet/dojo.webp',speaker:'{playerName}',text:'Koharu… he turned into a boy!'},
    {title:'The Midnight Mystery',image:'assets/story/midnight-puppet/dojo.webp',speaker:'Koharu',text:'A walking wooden boy?! Am I dreaming? Wait… he’s leaving the Dojo! Let’s follow him, {playerName}. Be quiet. We don’t want him to notice us.'},
    {title:'The Abandoned Puppet House',image:'assets/story/midnight-puppet/workshop.webp',speaker:'Narrator',text:'Deep within the forest, the boy entered a ruined building. You and Koharu slipped through its door.'},
    {title:'The Abandoned Puppet House',image:'assets/story/midnight-puppet/workshop.webp',speaker:'Koharu',text:'This place is terrifying… There are wooden dolls everywhere. Some don’t even have faces. {playerName}, I have a really bad feeling about this.'},
    {title:'The Broken Promise',image:'assets/story/midnight-puppet/workshop.webp',speaker:'Pinocchio',text:'You promised me! You said I could become a real boy! I did everything you asked.'},
    {title:'The Forbidden Experiment',image:'assets/story/midnight-puppet/puppeteer.webp',speaker:'Puppeteer',text:'Welcome to my humble workshop! For years I have experimented with your precious Sacred Yuzu Tree. Wood that can heal itself… crystals containing the essence of life! Why should such power belong to a tree?'},
    {title:'The Forbidden Experiment',image:'assets/story/midnight-puppet/puppeteer.webp',speaker:'Koharu',text:'You’re insane! The Sacred Tree protects all of us!'},
    {title:'The Forbidden Experiment',image:'assets/story/midnight-puppet/puppeteer.webp',speaker:'Puppeteer',text:'Protects us? I’m creating life itself! Pinocchio is my greatest achievement. He thinks, speaks, even dreams! And still he refuses to obey me.'},
    {title:'The Broken Promise',image:'assets/story/midnight-puppet/workshop.webp',speaker:'Pinocchio',text:'You promised to make me human. I just wanted to walk through the village, see the world… have friends. I didn’t want to spend my whole life standing in that Dojo.'},
    {title:'The Broken Promise',image:'assets/story/midnight-puppet/workshop.webp',speaker:'Koharu',text:'You don’t have to become human to be our friend.'},
    {title:'The Mad Puppeteer',image:'assets/story/midnight-puppet/puppeteer.webp',speaker:'Puppeteer',text:'Human?! Why would I turn perfection into something so fragile? Children! Show our guests what the power of their beloved tree can do!'},
    {title:'The Mad Puppeteer',image:'assets/story/midnight-puppet/puppeteer.webp',speaker:'Koharu',text:'{playerName}, get ready! They’re coming!'}
  ];
  const puppetEnding=[
    {title:'Broken Strings',image:'assets/story/midnight-puppet/workshop.webp',speaker:'Narrator',text:'The Puppeteer fell. His glowing threads broke, and the wooden dolls grew still. Sacred energy escaped the workshop, returning to the Yuzu Tree.'},
    {title:'A New Beginning',image:'assets/story/midnight-puppet/workshop.webp',speaker:'Koharu',text:'You’re free now, Pinocchio! What are you going to do?'},
    {title:'A New Beginning',image:'assets/story/midnight-puppet/workshop.webp',speaker:'Pinocchio',text:'I want to find a job, earn some crystals and see the world!'},
    {title:'A New Beginning',image:'assets/story/midnight-puppet/workshop.webp',speaker:'Koharu',text:'Just promise me you won’t get into trouble.'},
    {title:'Akuma’s New Assistant',image:'assets/story/midnight-puppet/shop.webp',speaker:'Akuma',text:'Allow me to introduce my new assistant!'},
    {title:'Akuma’s New Assistant',image:'assets/story/midnight-puppet/shop.webp',speaker:'Pinocchio',text:'Welcome! Every bargain here is completely fair and honest!'},
    {title:'Akuma’s New Assistant',image:'assets/story/midnight-puppet/shop.webp',speaker:'Narrator',text:'His nose immediately grew longer.'},
    {title:'Akuma’s New Assistant',image:'assets/story/midnight-puppet/shop.webp',speaker:'Akuma',text:'Perfect. You’re a natural.'},
    {title:'Akuma’s New Assistant',image:'assets/story/midnight-puppet/shop.webp',speaker:'Koharu',text:'…What have we done?'}
  ];
  function puppetStoryPages(kind='all'){return (kind==='intro'?puppetIntro:kind==='victory'?puppetEnding:[...puppetIntro,...puppetEnding]).map(p=>({...p}));}
  function puppetStatus(){
    const j=read(),d=j.dojoTraining,p=d.puppeteer;
    const playerHP=puppetInt(j.playerHP,0,100,100);
    return {journal:j,p,playerHP,eligible:d.dailyVictories>=4&&YuzuTree.getProgress().level>=3,
      guardianActive:!!j.guardianTrial,pendingCount:Object.values(p.pending).reduce((a,b)=>a+b,0)};
  }
  const puppetFail=message=>({ok:false,message});
  function puppetBegin(){
    const s=puppetStatus();if(s.guardianActive)return puppetFail('Finish the Guardian Trial first.');
    if(s.p.phase==='locked'){
      if(!s.eligible)return puppetFail('Complete four daily trainings and reach Sacred Tree Level 3.');
      s.p.phase='intro';save(s.journal);
    }
    return {ok:true};
  }
  function puppetEnter(){
    const s=puppetStatus();if(s.guardianActive||s.p.phase!=='intro')return puppetFail('The workshop is not available.');
    s.p.phase='battle';save(s.journal);return {ok:true};
  }
  function puppetGrant(j,p){
    const grant=[],caps=YuzuItems.inventoryCaps;
    j.weapons=Array.isArray(j.weapons)?j.weapons:[];
    j.fruits={...j.fruits};j.honey={...j.honey};
    if(p.pending.weapon&&j.weapons.length<caps.weapons){
      j.weapons.push({grade:'legendary',uses:YuzuItems.grades.legendary.uses});p.pending.weapon=0;grant.push('Yuzu Divine Blade');
    }
    if(p.pending.fruit&&int(j.fruits.legendary)<caps.fruits){
      j.fruits.legendary=int(j.fruits.legendary)+1;p.pending.fruit=0;grant.push('Divine Yuzu');
    }
    if(p.pending.honey&&int(j.honey.legendary)<caps.honey){
      j.honey.legendary=int(j.honey.legendary)+1;p.pending.honey=0;grant.push('Sacred Nectar');
    }
    return grant;
  }
  function puppetSettle(){
    const s=puppetStatus(),reward=s.p.treeReward;
    if(!reward||reward.applied)return false;
    const missing=Math.max(0,reward.target-YuzuTree.readHP());
    if(missing)YuzuTree.restoreAmount(missing);
    if(YuzuTree.readHP()<reward.target)return false;
    reward.applied=true;s.journal.hp=int(s.journal.hp)+reward.amount;save(s.journal);return true;
  }
  function puppetClaim(){
    const s=puppetStatus();if(!['victory','complete'].includes(s.p.phase))return puppetFail('No quest rewards available.');
    const grant=puppetGrant(s.journal,s.p);if(grant.length)save(s.journal);
    return {ok:!!grant.length,message:grant.length?'Received: '+grant.join(', '):'No room for remaining rewards.'};
  }
  function puppetComplete(){
    const s=puppetStatus();if(s.p.phase!=='victory')return puppetFail('Victory has not been recorded.');
    s.p.phase='complete';save(s.journal);return {ok:true};
  }
  function puppetAction(kind,token){
    const s=puppetStatus(),j=s.journal,p=s.p;
    if(s.guardianActive||p.phase!=='battle')return puppetFail('No active Puppeteer battle.');
    j.playerHP=s.playerHP;
    if(kind==='heal'){
      const r=YuzuStamina.eat(j,token);if(!r.ok)return r;save(j);return {...r,enemy:'No counterattack.'};
    }
    if(!j.playerHP)return puppetFail('Restore your HP with fruit or retreat.');
    if(kind==='honey'){
      if(p.honey||!Object.hasOwn(YuzuItems.honey,token)||!(j.honey?.[token]>0))return puppetFail('Honey cannot be used right now.');
      j.honey[token]--;p.honey={grade:token,remaining:YuzuItems.honey[token].turns};save(j);return {ok:true,message:YuzuItems.honey[token].name+' activated.'};
    }
    if(!['attack','wait'].includes(kind))return puppetFail('Invalid action.');
    const ranged=kind==='attack'&&YuzuRanged.isToken(token);
    const messages=[];let enemy='No counterattack.';const hadDolls=p.dolls.length>0;
    if(kind==='wait'){
      if(!p.strings)return puppetFail('There are no strings to escape.');
      p.strings=false;messages.push('You cut free of the invisible strings.');
    }else{
      if(p.strings&&!ranged)return puppetFail('Invisible strings block swords. Use ranged attacks or break free.');
      let damage,name='You';
      if(ranged){
        const shot=YuzuRanged.consume(j,token);if(!shot)return puppetFail('No usable ammunition.');
        damage=shot.damage;name=shot.name;
      }else{
        const w=j.weapons?.[token],g=w&&YuzuItems.grades[w.grade];
        if(!Number.isSafeInteger(token)||token<0||!g||!Number.isSafeInteger(w.uses)||w.uses<1||w.uses>g.uses)return puppetFail('Choose a usable sword.');
        damage=YuzuStamina.strike(j,YuzuEnchantments.weaponDamage(w));
        const coating=YuzuEnchantments.attackCoating(w);
        if(coating){const info=YuzuEnchantments.describe(coating);p.effect={...coating,remaining:info.turns};delete w.coating;delete w.poisonGrade;}
        if(--w.uses===0)j.weapons.splice(token,1);
      }
      const doll=p.dolls.length>0;
      const hit=n=>{const amount=Math.min(doll?p.dolls[0]:p.hp,n);if(doll)p.dolls[0]-=amount;else p.hp-=amount;return amount;};
      messages.push(name+' dealt '+hit(damage)+' damage!'+(doll?' Wooden Doll intercepted the attack.':''));
      if(!ranged&&p.effect){
        const info=YuzuEnchantments.describe(p.effect);
        if(info.type==='oil'){const heal=Math.min(100-j.playerHP,info.amount);j.playerHP+=heal;if(heal)messages.push(info.icon+' Restored '+heal+' HP.');}
        else {const extra=hit(info.amount);if(extra)messages.push(info.icon+' '+info.name+': +'+extra+' damage.');}
        if(--p.effect.remaining===0)p.effect=null;
      }
      if(doll&&p.dolls[0]===0){p.dolls.shift();messages.push('Wooden Doll destroyed!');}
      p.strings=false;
    }
    p.turns++;
    if(p.hp===0){
      p.phase='victory';p.dolls=[];p.strings=false;p.effect=p.honey=null;
      p.pending={weapon:1,fruit:1,honey:1};
      const before=int(j.sacredCrystals);
      j.sacredCrystals=Math.min(Number.MAX_SAFE_INTEGER,before+PUPPET_CRYSTALS);
      const hpBefore=YuzuTree.readHP(),target=Math.min(YuzuTree.MAX_TOTAL_HP,hpBefore+PUPPET_TREE_HP);
      p.treeReward={target,amount:target-hpBefore,applied:false};
      const granted=puppetGrant(j,p);
      messages.push('The Mad Puppeteer defeated! +'+(j.sacredCrystals-before)+' Sacred Crystals.'+(granted.length?' Received: '+granted.join(', ')+'.':''));
      save(j);try{puppetSettle();}catch(e){console.error('Puppeteer tree reward pending',e);}
      return {ok:true,attack:kind==='attack',victory:true,message:messages.join(' '),enemy};
    }
    // Existing ranged combat rule: attacks with ammunition avoid retaliation.
    // Summon two at most, so the encounter is winnable even on weaker equipment.
    if(p.turns%4===0){
      if(!hadDolls){p.dolls=[PUPPET_DOLL_HP,PUPPET_DOLL_HP];messages.push('Puppet Army! Two dolls guard the master.');}
      p.strings=true;messages.push('Invisible strings block the next sword attack.');
    }
    if(!ranged){
      let incoming=10+p.dolls.length*3;
      if(p.honey){
        const item=YuzuItems.honey[p.honey.grade];
        incoming=Math.max(1,Math.round(incoming*(1-item.reduction)));
        if(--p.honey.remaining===0)p.honey=null;
      }
      const actual=Math.min(j.playerHP,incoming);j.playerHP-=actual;enemy='Puppeteer and dolls counterattack — '+actual+' damage.';
    }
    if(!j.playerHP){p.honey=p.effect=null;}
    save(j);return {ok:true,attack:kind==='attack',message:messages.join(' '),enemy};
  }

  return { puppetStatus,puppetBegin,puppetEnter,puppetAction,puppetComplete,puppetClaim,puppetSettle,puppetStoryPages, MAX_HP, localDay, normalize, getStatus, attack, claimPending, settleTreeReward, finishStory, storyPages, finishKnightStory, knightStoryPages, itemName };
})();
