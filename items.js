// Sacred Garden item system

const YuzuItems = (() => {

  const grades = {
    common: {
  color: '#BFBFBF',
  weapon: 'Wooden Sword',
  damage: 5,
  uses: 3,
  fruit: 'Young Yuzu',
  healing: 10
},

    uncommon: {
  color: '#A9C987',
  weapon: 'Iron Sword',
  damage: 10,
  uses: 4,
  fruit: 'Ripe Yuzu',
  healing: 15
},
    rare: {
      color: '#75AAFF',
      weapon: 'Sacred Blade',
      damage: 20,
      uses: 5,
      fruit: 'Juicy Yuzu',
      healing: 20
    },

    epic: {
      color: '#C59AEE',
      weapon: 'Spirit Katana',
      damage: 35,
      uses: 6,
      fruit: 'Golden Yuzu',
      healing: 35
    },

    legendary: {
      color: '#E9A45E',
      weapon: 'Yuzu Divine Blade',
      damage: 50,
      uses: 10,
      fruit: 'Divine Yuzu',
      healing: 50
    }
  };
  const lightSources = {
  candle: {
    name: 'Candle',
    minutes: 5,
    icon: '🕯️',
    color: '#BFBFBF'
  },

  torch: {
    name: 'Torch',
    minutes: 10,
    icon: '🔥',
    color: '#A9C987'
  },

  lantern: {
    name: 'Lantern',
    minutes: 15,
    icon: '🏮',
    color: '#75AAFF'
  },

  sacredLantern: {
    name: 'Sacred Lantern',
    minutes: 20,
    icon: '✨',
    color: '#E9A45E'
  }
};
  const honey = {
  common: {
    name: 'Wild Honey',
    color: '#BFBFBF',
    reduction: 0.10,
    turns: 3
  },

  uncommon: {
    name: 'Blossom Honey',
    color: '#A9C987',
    reduction: 0.20,
    turns: 3
  },

  rare: {
    name: 'Golden Honey',
    color: '#75AAFF',
    reduction: 0.30,
    turns: 4
  },

  epic: {
    name: 'Spirit Honey',
    color: '#C59AEE',
    reduction: 0.40,
    turns: 4
  },

  legendary: {
    name: 'Sacred Nectar',
    color: '#E9A45E',
    reduction: 0.50,
    turns: 5
  }
};

function normalizeHoney(saved = {}) {

  const result = {};

  for (const grade of Object.keys(honey)) {

    const count = saved?.[grade];

    result[grade] = Number.isSafeInteger(count)
      ? Math.max(0, Math.min(20, count))
      : 0;

  }

  return result;
}
const inventoryCaps = {
  sacredKeys: 1,
  weapons: 30,
  fruits: 20,
  lights: 10,
  carrots: 99,
  honey: 20
};
  function normalizeHoneyEffect(saved) {

  if (!saved) return null;

  if (!Object.hasOwn(honey, saved.grade)) {
    return null;
  }

  if (
    !Number.isSafeInteger(saved.remaining) ||
    saved.remaining < 1
  ) {
    return null;
  }

  return {
    grade: saved.grade,
    remaining: Math.min(
      saved.remaining,
      honey[saved.grade].turns
    )
  };
}

  const dropChances = {
  3: {
    weapon: 0.15,
    fruit: 0.20,
    carrot: 0.25,
    light: 0.35
  },

  4: {
    weapon: 0.30,
    fruit: 0.35,
    carrot: 0.40,
    light: 0.50
  },

  5: {
    weapon: 0.50,
    fruit: 0.50,
    carrot: 0.60,
    light: 0.65
  }
};
  const rarityWeights = {
    3: [70, 20, 7, 2, 1],
    4: [45, 30, 18, 5, 2],
    5: [25, 30, 25, 15, 5]
  };

  // =============================================
// SACRED MUSHROOMS
// =============================================

const mushrooms = {

  common: {
    name: 'Woodland Mushroom',
    color: '#BFBFBF',
    poisonDamage: 2,
    cookedHealing: 5
  },

  uncommon: {
    name: 'Mosscap Mushroom',
    color: '#A9C987',
    poisonDamage: 4,
    cookedHealing: 10
  },

  rare: {
    name: 'Moonveil Mushroom',
    color: '#75AAFF',
    poisonDamage: 6,
    cookedHealing: 15
  },

  epic: {
    name: 'Spiritcap Mushroom',
    color: '#C59AEE',
    poisonDamage: 10,
    cookedHealing: 25
  },

  legendary: {
    name: 'Golden Yuzu Mushroom',
    color: '#E9A45E',
    poisonDamage: 15,
    cookedHealing: 40
  }

};

function normalizeMushrooms(saved = {}) {

  saved = saved || {};

  const result = {};

  for (const grade of Object.keys(mushrooms)) {

    const count = saved[grade];

    result[grade] = Number.isSafeInteger(count)
      ? Math.max(0, Math.min(99, count))
      : 0;

  }

  return result;
}
  function rollGrade(size) {
    const names = Object.keys(grades);
    const weights = rarityWeights[size] || rarityWeights[3];

    let roll = Math.random() * 100;

    for (let i = 0; i < names.length; i++) {
      roll -= weights[i];

      if (roll < 0) {
        return names[i];
      }
    }

    return 'common';
  }
function rollRewards(size, fortune = null) {
  const chance = dropChances[size];
  const adjust = rate =>
    fortune && typeof YuzuFortune !== 'undefined'
      ? YuzuFortune.adjustChance(rate, fortune)
      : rate;

  let weapon = null;
  let fruit = null;

  if (chance) {
    if (Math.random() < adjust(chance.weapon)) {
      const grade = rollGrade(size);

      weapon = {
        grade: grade,
        uses: grades[grade].uses
      };
    }

    if (Math.random() < adjust(chance.fruit)) {
      fruit = rollGrade(size);
    }
  }

  const carrot =
    Math.random() < adjust((chance?.carrot || 0));

  let light = null;

if (Math.random() < adjust((chance?.light || 0))) {
  const grade = rollGrade(size);

  const lightGrades = {
    common: 'candle',
    uncommon: 'torch',
    rare: 'lantern',
    epic: 'sacredLantern',
    legendary: 'sacredLantern'
  };

  light = lightGrades[grade];
}

return { weapon, fruit, carrot, light };
}

return {
  grades,
  lightSources,
  inventoryCaps,
  mushrooms,
  normalizeMushrooms,
  rollGrade,
  rollRewards,
  honey,
normalizeHoney,
normalizeHoneyEffect,
};

})();

// Permanent bows and expendable ranged ammunition. Kept in the shared item
// module so every existing combat/search page already loads it.
const YuzuRanged = (() => {
  'use strict';
  const grades = Object.keys(YuzuItems.grades);
  const names = ['Wooden Bow','Bamboo Bow','Sacred Bow','Spirit Bow','Divine Yuzu Bow'];
  const damage = [2,4,7,12,20];
  const types = ['arrows','shurikens'];
  const cap = 99;
  const empty = () => Object.fromEntries(grades.map(g => [g,0]));
  const valid = g => grades.includes(g);
  const normalizeCounts = saved => Object.fromEntries(grades.map(g => [g,
    Number.isSafeInteger(saved?.[g]) ? Math.max(0, Math.min(cap,saved[g])) : 0]));
  function normalize(saved) {
    const bows = grades.filter(g=>saved?.bows?.[g] === true);
    return {
      bows: Object.fromEntries(grades.map(g=>[g,bows.includes(g)])),
      equipped: bows.includes(saved?.equipped) ? saved.equipped : null,
      arrows: normalizeCounts(saved?.arrows),
      shurikens: normalizeCounts(saved?.shurikens)
    };
  }
  function bow(g) {
    if (!valid(g)) return null;
    const i=grades.indexOf(g);
    return {name:names[i],bonus:i+1,color:YuzuItems.grades[g].color,icon:'🏹'};
  }
  function ammo(type,g) {
    if (!types.includes(type)||!valid(g)) return null;
    return {name:g[0].toUpperCase()+g.slice(1)+(type==='arrows'?' Arrow':' Shuriken'),
      damage:damage[grades.indexOf(g)],color:YuzuItems.grades[g].color,icon:type==='arrows'?'➶':'✦'};
  }
  function addBow(j,g) {
    const r=normalize(j.ranged);
    if(!valid(g)||r.bows[g])return false;
    r.bows[g]=true;
    if(!r.equipped)r.equipped=g;
    j.ranged=r;
    return true;
  }
  function equip(j,g) {
    const r=normalize(j.ranged);
    if(!valid(g)||!r.bows[g])return false;
    r.equipped=g;j.ranged=r;return true;
  }
  function addAmmo(j,type,g,count) {
    if(!ammo(type,g)||!Number.isSafeInteger(count)||count<=0)return 0;
    const r=normalize(j.ranged);
    const added=Math.min(count,cap-r[type][g]);
    r[type][g]+=added;j.ranged=r;return added;
  }
  function roll(j,type,chance,size,count=3) {
    const fortune=j.fortune;
    const validFortune=fortune && Number.isSafeInteger(fortune.drawnAt) &&
      fortune.drawnAt>0 && Number.isSafeInteger(fortune.drawnAt+86400000) &&
      fortune.drawnAt+86400000>Date.now();
    const delta=validFortune?(fortune.result==='good'?0.01:fortune.result==='bad'?-0.01:0):0;
    const rate=typeof YuzuFortune!=='undefined'?YuzuFortune.adjustChance(chance,fortune):Math.max(0,Math.min(1,chance+delta));
    if(Math.random()>=rate)return null;
    const grade=YuzuItems.rollGrade(size);
    const added=addAmmo(j,type,grade,count);
    return {type,grade,count:added};
  }
  function isToken(value) { return typeof value==='string' && /^(arrows|shurikens):/.test(value); }
  function quote(j,token) {
    if(!isToken(token))return null;
    const [type,grade,...rest]=token.split(':');
    if(rest.length)return null;
    const r=normalize(j.ranged), item=ammo(type,grade);
    if(!item||r[type][grade]<1||(type==='arrows'&&!r.equipped))return null;
    return {...item,type,grade,token,count:r[type][grade],
      damage:item.damage+(type==='arrows'?bow(r.equipped).bonus:0)};
  }
  function consume(j,token) {
    const shot=quote(j,token);
    if(!shot)return null;
    const r=normalize(j.ranged);r[shot.type][shot.grade]--;j.ranged=r;
    return shot;
  }
  function options(j) {
    return types.flatMap(type=>grades.map(g=>quote(j,type+':'+g)).filter(Boolean));
  }
  function currentOptions() {
    try{return options(JSON.parse(localStorage.getItem('yuzuyuGardenJournal')||'{}'));}catch(_){return [];}
  }
  function label(shot) {return shot.icon+' '+shot.name+' · '+shot.damage+' DMG · ×'+shot.count+' · No retaliation';}
  function selection(value){return isToken(value)?value:Number(value);}
  function rewardLabel(r){const item=ammo(r.type,r.grade);return item?item.icon+' '+item.name+' ×'+r.count:'';}
  function normalizeLoot(saved) {
    return Object.fromEntries(types.map(type=>[type,normalizeCounts(saved?.[type])]));
  }
  function lootRows(saved) {
    const loot=normalizeLoot(saved);
    return types.flatMap(type=>grades.filter(g=>loot[type][g]>0).map(grade=>({type,grade,count:loot[type][grade]})));
  }
  return {grades,types,cap,normalize,bow,ammo,addBow,equip,addAmmo,roll,isToken,quote,consume,options,currentOptions,label,selection,rewardLabel,normalizeLoot,lootRows};
})();
