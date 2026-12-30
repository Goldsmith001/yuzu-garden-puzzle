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

// Shared stamina — store recovery time, not floating-point percentages.
// A full hour is the cap; each sword strike spends one third of it.
const YuzuStamina = (() => {
  'use strict';
  const FULL = 3600000, COST = FULL / 3;
  const fruitMinutes = Object.freeze({common:3,uncommon:5,rare:10,epic:15,legendary:20});
  const KEY = 'yuzuyuGardenJournal';
  function normalize(saved, now = Date.now()) {
    const charge = Number.isSafeInteger(saved?.chargeMs)
      ? Math.max(0, Math.min(FULL, saved.chargeMs)) : FULL;
    const at = Number.isSafeInteger(saved?.updatedAt) && saved.updatedAt >= 0
      ? Math.min(now, saved.updatedAt) : now;
    return {chargeMs: Math.min(FULL, charge + Math.max(0, now - at)), updatedAt: now};
  }
  function status(journal, now = Date.now()) {
    const s = normalize(journal?.stamina, now);
    return {...s, percent: s.chargeMs / FULL * 100, full: s.chargeMs === FULL, remainingMs: FULL - s.chargeMs};
  }
  function damage(base, journal, now = Date.now()) {
    return Math.round(base * (1 + status(journal, now).chargeMs / FULL));
  }
  function strike(journal, base, now = Date.now()) {
    const s = normalize(journal.stamina, now);
    const total = Math.round(base * (1 + s.chargeMs / FULL));
    journal.stamina = {chargeMs: Math.max(0, s.chargeMs - COST), updatedAt: now};
    return total;
  }
  function describeFruit(grade) {
    return '+' + fruitMinutes[grade] + ' min stamina';
  }
  function eat(journal, grade, now = Date.now()) {
    if (!Object.hasOwn(fruitMinutes, grade) || !Number.isSafeInteger(journal.fruits?.[grade]) || journal.fruits[grade] < 1)
      return {ok:false, message:'You do not have this fruit.'};
    const hp = Number.isSafeInteger(journal.playerHP) ? Math.max(0, Math.min(100,journal.playerHP)) : 100;
    const s = normalize(journal.stamina, now);
    const restoredHP = Math.min(100-hp,YuzuItems.grades[grade].healing);
    const restoredMs = Math.min(FULL-s.chargeMs,fruitMinutes[grade]*60000);
    if (!restoredHP && !restoredMs) return {ok:false,message:'Health and stamina are already full.'};
    journal.playerHP = hp + restoredHP;
    journal.fruits = {...journal.fruits,[grade]:journal.fruits[grade]-1};
    journal.stamina = {chargeMs:s.chargeMs+restoredMs,updatedAt:now};
    const pieces = [];
    if(restoredHP) pieces.push(restoredHP+' HP');
    if(restoredMs) pieces.push((restoredMs/60000).toFixed(1).replace(/\.0$/,'')+' min stamina');
    return {ok:true,restoredHP,restoredMs,message:'🍋 Restored '+pieces.join(' and ')+'!'};
  }
  function read() {
    try {return JSON.parse(localStorage.getItem(KEY)||'{}')||{};} catch (_) {return {};}
  }
  function current() {return status(read());}
  // Single live, read-only indicator per document. No timer writes to the save.
  let bar = null, timer = null;
  function paint() {
    if (!bar || !bar.isConnected) return;
    if(document.hidden) return;
    const s = current();
    const percent = s.percent.toFixed(1).replace(/\.0$/,'');
    const seconds = Math.ceil(s.remainingMs/1000);
    const minutes = Math.floor(seconds/60);
    const countdown = String(minutes).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
    bar.firstElementChild.textContent = '⚡ Stamina · +'+Math.round(s.percent)+'% sword DMG';
    bar.children[1].lastElementChild.textContent = percent+'%';
    bar.children[1].firstElementChild.style.width = s.percent+'%';
    bar.children[1].setAttribute('aria-valuenow',percent);
    bar.lastElementChild.textContent = s.full ? 'Fully rested' : 'Full in '+countdown;
  }
  function mount(anchorId) {
    const anchor = document.getElementById(anchorId)?.parentElement;
    if(!anchor) return;
    // Keep the existing HP meter and shared combat controls together.
    if (!anchor.parentElement.classList.contains('yuzu-combat-status')) {
      const panel = document.createElement('div');
      panel.className = 'yuzu-combat-status';
      panel.style.cssText = 'box-sizing:border-box;width:100%;min-width:0;background:#211b24;color:#fff0d4;border:1px solid #b89a65;border-radius:8px;padding:clamp(5px,.65vw,10px);text-align:center;line-height:1.25;box-shadow:0 2px 8px #0006;';
      const previous = anchor.previousElementSibling;
      anchor.before(panel);
      if (previous && (previous.matches('.player-panel h2') || previous.id === 'forestPlayerHP')) {
        panel.appendChild(previous);
        previous.style.color = '#ffe7b0';
      }
      panel.appendChild(anchor);
      anchor.style.boxSizing = 'border-box';
      anchor.style.width = '100%';
      anchor.style.height = 'clamp(18px,2vw,26px)';
      if (anchorId === 'dojoHealthFill') {
        panel.style.maxWidth = '540px';
        panel.style.margin = '0 auto';
      }
    }
    if(!bar || !bar.isConnected) {
      bar = document.createElement('div');bar.id='yuzuStaminaBar';
      bar.style.cssText='width:100%;margin:7px 0 4px;box-sizing:border-box;text-align:center;line-height:1.3;font-size:clamp(12px,1.1vw,16px);color:#fff0d4;';
      const text=document.createElement('div');text.style.cssText='font-weight:bold;margin-bottom:3px;';
      const track=document.createElement('div');track.style.cssText='position:relative;box-sizing:border-box;height:clamp(18px,2vw,26px);overflow:hidden;border:1px solid #b68b49;border-radius:6px;background:#44382b;';
      track.setAttribute('role','progressbar');track.setAttribute('aria-label','Sacred stamina');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');
      const fill=document.createElement('div');fill.style.cssText='height:100%;background:linear-gradient(#ffed9d,#e7a443);border-radius:20px;';
      const time=document.createElement('small');time.style.cssText='display:block;margin-top:3px;font-size:.85em;';
      const value=document.createElement('span');
      value.style.cssText='position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-weight:bold;text-shadow:0 1px 3px #000,0 0 4px #000;';
      track.append(fill,value);bar.append(text,track,time);
    }
    if(anchor.nextElementSibling!==bar) {
      anchor.insertAdjacentElement('afterend',bar);
    }
    paint();
    if(timer===null)timer=setInterval(()=>{if(bar?.isConnected && !document.hidden && bar.getClientRects().length)paint();},1000);
  }
  return {FULL,COST,fruitMinutes,normalize,status,damage,strike,eat,describeFruit,current,mount};
})();

// Combat feedback is UI-only: no new save fields and no changes to damage.
const YuzuCombatFeedback = (() => {
  'use strict';
  const KEY = 'yuzuyuGardenJournal';
  const MAX = 30;
  let entries = [], button, dialog, log, effects, title;
  let sequence = 0;
  function snapshot() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; }
    catch (_) { return {}; }
  }
  function spent(before, after) {
    return Object.keys(before || {}).some(k => Number.isSafeInteger(before[k]) &&
      before[k] > 0 && (after?.[k] || 0) === before[k] - 1);
  }
  function cues(before, after, result, kind, now = Date.now()) {
    const message = typeof result === 'string' ? result : result?.message || '';
    if (result?.ok === false || result?.success === false || result?.error) return [];
    if (JSON.stringify(before) === JSON.stringify(after)) return [];
    // Victory rewards can refill the same ammunition in the same save,
    // so the successful engine result takes priority over net stock.
    if (kind === 'attack' || result?.attack === true) {
      if (/^(?:Common|Uncommon|Rare|Epic|Legendary) Arrow dealt [1-9]\d* damage!/i.test(message)) return ['arrow'];
      if (/^(?:Common|Uncommon|Rare|Epic|Legendary) Shuriken dealt [1-9]\d* damage!/i.test(message)) return ['shuriken'];
    }
    if (spent(before.ranged?.arrows, after.ranged?.arrows)) return ['arrow'];
    if (spent(before.ranged?.shurikens, after.ranged?.shurikens)) return ['shuriken'];
    if (spent(before.fruits, after.fruits) || spent(before.honey, after.honey)) return ['eat'];
    if (kind !== 'attack' && result?.attack !== true) return [];
    if (!/\b(?:dealt [1-9]\d* damage|[1-9]\d* damage!)/i.test(message)) return [];
    const output = [YuzuStamina.status(before, now).full ? 'chargedSlash' : 'slash'];
    // Read the engine's actual positive-effect result, not a mere coating
    // activation or expiration. Each engine reports its real capped damage.
    if (/🔥\s*(?:Flame:\s*)?\+[1-9]\d*\s+(?:flame\s+)?damage/i.test(message)) output.push('burn');
    if (/☠️?\s*(?:Poison:\s*)?\+[1-9]\d*\s+(?:poison\s+)?damage/i.test(message)) output.push('poison');
    if (/(?:Sacred Yuzu Oil restored|Restored|Simulated healing:\s*\+)\s*[1-9]\d* HP/i.test(message)) output.push('magicHeal');
    return output;
  }
  function sound(names) {
    if (!names.length) return;
    try {
      if (window.parent !== window)
        window.parent.postMessage({type:'yuzuCombatSFX', cues:names}, window.location.origin);
    } catch (_) {}
  }
  function perform(fn, kind = 'auto') {
    const before = snapshot(), now = Date.now();
    const result = fn();
    try {
      const after = snapshot();
      const names = cues(before, after, result, kind, now);
      sound(names);
      const message = typeof result === 'string' ? result : result?.message;
      if (message && names.length) {
        const enemy = typeof result === 'object' && result?.enemy;
        const text = message + (enemy && !message.includes(enemy) ? '\n' + enemy : '');
        entries.unshift({number:++sequence, text});
        if(entries.length > MAX) entries.length = MAX;
        paintLog();
      }
    } catch (_) { /* Feedback must never interrupt combat. */ }
    return result;
  }
  function paintLog() {
    if (!log) return;
    log.replaceChildren();
    if (!entries.length) {
      const empty = document.createElement('p');
      empty.textContent = 'Your combat actions will appear here.';
      log.append(empty); return;
    }
    for (const entry of entries) {
      const row = document.createElement('div');
      row.style.cssText = 'border-bottom:1px solid #554637;padding:9px 0;white-space:pre-line;overflow-wrap:anywhere;line-height:1.45;';
      const label = document.createElement('small');
      label.textContent = 'Action ' + entry.number;
      label.style.cssText = 'color:#c6ab79;display:block;margin-bottom:3px;';
      const body = document.createElement('div');
      body.textContent = entry.text;
      row.append(label,body);log.append(row);
    }
    log.scrollTop=0;
  }
  function create() {
    button=document.createElement('button');button.type='button';
    button.textContent='⚔ Effects & Battle Log';button.id='yuzuCombatLogButton';
    button.style.cssText='display:block;width:100%;margin:5px 0;padding:5px 8px;min-height:32px;pointer-events:auto;border:1px solid #b89a65;border-radius:6px;color:#ffe7b0;background:#29212aeF;font:inherit;cursor:pointer;line-height:1.2;';
    dialog=document.createElement('dialog');dialog.id='yuzuCombatLogDialog';
    dialog.style.cssText='position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(560px,92vw);max-width:92vw;max-height:88dvh;overflow:auto;overscroll-behavior:contain;background:#211c26;color:#f8efd9;border:1px solid #b89a65;border-radius:12px;padding:14px;font:clamp(13px,1.15vw,17px)/1.4 Georgia,serif;box-shadow:0 12px 45px #000b;text-align:left;';
    dialog.setAttribute('aria-labelledby','yuzuCombatLogTitle');
    const header=document.createElement('div');header.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:12px;';
    title=document.createElement('h2');title.id='yuzuCombatLogTitle';title.textContent='Combat Status';title.style.cssText='font-size:1.3em;color:#ffe7b0;margin:0;';
    const close=document.createElement('button');close.type='button';close.textContent='Close';close.style.cssText='min-height:36px;padding:6px 12px;color:#ffe7b0;background:#49392d;border:1px solid #b89a65;border-radius:6px;font:inherit;cursor:pointer;';
    close.addEventListener('click',()=>dialog.close());header.append(title,close);
    effects=document.createElement('div');effects.style.cssText='background:#302833;border:1px solid #65513c;border-radius:7px;padding:9px;margin:12px 0;white-space:pre-line;line-height:1.55;';
    const heading=document.createElement('h3');heading.textContent='Battle Log';heading.style.cssText='font-size:1.05em;color:#ffe7b0;margin:12px 0 4px;';
    log=document.createElement('div');log.style.cssText='max-height:min(42dvh,310px);overflow-y:auto;overscroll-behavior:contain;';
    dialog.append(header,effects,heading,log);document.body.append(dialog);
    button.addEventListener('click',()=>{paintLog();if(!dialog.open)dialog.showModal();});
  }
  function mount(anchorId, active, honey, warning = '') {
    try {
      const track=document.getElementById(anchorId)?.parentElement;
      if (!track) return;
      if (!button) create();
      const stamina=document.getElementById('yuzuStaminaBar');
      const anchor=stamina?.parentElement===track.parentElement ? stamina : track;
      if(anchor.nextElementSibling!==button) anchor.insertAdjacentElement('afterend',button);
      const lines=[];
      const info=YuzuEnchantments.describe(active);
      if(info && active?.remaining) lines.push(info.icon+' '+info.label+' — '+info.amount+' '+(info.type==='oil'?'HP':'damage')+'/turn · '+active.remaining+' turns');
      if(honey?.remaining) {
        const item=YuzuItems.honey[honey.grade];
        if(item) lines.push('🍯 '+item.name+' — '+Math.round(item.reduction*100)+'% protection · '+honey.remaining+' turns');
      }
      effects.textContent='Active Effects\n'+(lines.length?lines.join('\n'):'No active effects.')+(warning?'\n⚠ '+warning:'');
    } catch (_) { /* Older layouts can still play normally. */ }
  }
  return {perform,mount,cues};
})();
