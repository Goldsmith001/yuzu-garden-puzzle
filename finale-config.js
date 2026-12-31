// Final journey: original bosses VI–IX and save normalization.
// The data and eligibility functions are also used by the garden menu.
const YuzuFinale = (() => {
  'use strict';
  const bosses = {
    6: { roman:'VI', name:'Skeleton Army', title:'The Graveyard of the Forgotten', hp:500, normal:5, special:8, interval:4, attack:'Bone Strike', skill:'Bone Rush', artwork:'assets/dungeon6/skeleton-army.webp' },
    7: { roman:'VII', name:'The Lich King', title:'The Throne of the Restless Dead', hp:6000, normal:20, special:28, interval:4, attack:'Spectral Bolt', skill:'Soul Rend', artwork:'assets/dungeon7/lich-king.webp' },
    8: { roman:'VIII', name:'The Crimson Sovereign', title:'The Crimson Cathedral', hp:7000, normal:22, special:30, interval:4, attack:'Crimson Strike', skill:'Life Drain', artwork:'assets/dungeon8/crimson-sovereign.webp' },
    9: { roman:'IX', name:'The Overlord', title:'The Heart of Darkness', hp:8000, normal:25, special:35, interval:4, attack:'Void Strike', skill:'End of Dawn', artwork:'assets/dungeon9/overlord.webp' }
  };
  function parseBoss(value) {
    const n = Number(value);
    return Number.isInteger(n) && Object.hasOwn(bosses,n) ? n : null;
  }
  function fromUrl() {
    return parseBoss(new URLSearchParams(location.search).get('boss'));
  }
  function normalize(saved={}) {
    return Object.fromEntries(Object.entries(bosses).map(([id,boss])=>{
      const s=saved?.[id]||{};
      const hp=Number.isSafeInteger(s.hp)&&s.hp>=0?Math.min(boss.hp,s.hp):null;
      return [id,{
        hp,
        turns:Number.isSafeInteger(s.turns)&&s.turns>=0?s.turns:0,
        introSeen:s.introSeen===true,
        victorySeen:hp===0&&s.victorySeen===true,
        battleEffect:hp===0||hp===null?null:YuzuEnchantments.normalizeActive(s.battleEffect),
        honeyEffect:hp===0||hp===null?null:YuzuItems.normalizeHoneyEffect(s.honeyEffect)
      }];
    }));
  }
  function read() {
    const j=JSON.parse(localStorage.getItem('yuzuyuGardenJournal')||'{}');
    if(!j||typeof j!=='object'||Array.isArray(j))throw Error('Invalid garden journal');
    return j;
  }
  function save(j){localStorage.setItem('yuzuyuGardenJournal',JSON.stringify(j));}
  function completed(j,n) {
    const s=j.finaleBosses?.[n];
    return s?.hp===0&&s.victorySeen===true;
  }
  function available(j,n) {
    if(!parseBoss(n)||YuzuTree.getProgress().level<4||j.barrierRestored!==true||
      j.rottenOneHP!==0||j.rottenOneVictorySeen!==true||j.evilYuzuyuHP!==0||j.evilYuzuyuVictorySeen!==true)return false;
    for(let i=6;i<n;i++)if(!completed(j,i))return false;
    return true;
  }
  function explorationComplete(j,n) {
    return n!==6||(j.dungeon6GateUnlocked===true&&YuzuExploration.getStatus(6).complete);
  }
  function getAttack(n,hp,turn) {
    const b=bosses[n], special=turn%b.interval===0, enraged=n===9&&hp<=b.hp/2;
    return {special,label:special?b.skill:b.attack,damage:(special?b.special:b.normal)+(enraged?(special?5:3):0),enraged};
  }
  const route=(kind,n)=>'finale-'+kind+'.html?boss='+n;
  return {bosses,parseBoss,fromUrl,normalize,read,save,completed,available,explorationComplete,getAttack,route};
})();
// Append this entire section to the END of finale-config.js.
// Keep a free final-journey seal in the existing normalized boss record.
(() => {
  'use strict';
  const F = YuzuFinale;
  if (F.ringSaveInstalled) return;
  const normalize = F.normalize;
  F.normalize = function (saved, ...args) {
    const result = normalize.call(this, saved, ...args);
    for (const n of [7, 8, 9]) {
      const row = result[n];
      if (!row) continue;
      row.ringUnlocked = saved?.[n]?.ringUnlocked === true ||
        row.introSeen === true || Number.isSafeInteger(row.hp);
    }
    return result;
  };
  F.ringSaveInstalled = true;
})();
