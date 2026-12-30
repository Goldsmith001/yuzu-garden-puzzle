// Royal tribute: one fish, three inventory items, once per local calendar day.
const YuzuFishKingTribute = (() => {
  'use strict';
  const tiers = ['common','uncommon','rare','epic','legendary'];
  const lightKeys = ['candle','torch','lantern','sacredLantern','sacredLantern'];
  const weights = {
    common: [80,20,0,0,0],
    uncommon: [20,60,20,0,0],
    rare: [0,20,60,20,0],
    epic: [0,0,20,60,20],
    legendary: [0,0,0,45,55]
  };
  const n = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;
  const eligible = j => j?.dungeon4GateUnlocked === true && j.rottenOneIntroSeen === true &&
    j.fishKingQuestUnlocked === true && j.sacredBubble === true && YuzuPondFishing.unlocked(j);
  const lastDate = j => typeof j?.fishKingTributeDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(j.fishKingTributeDate) ? j.fishKingTributeDate : '';
  const available = (j,date=new Date()) => eligible(j) && lastDate(j) < YuzuPondFishing.localDay(date);
  const randomIndex = (length,random) => Math.min(length-1,Math.floor(Math.max(0,random())*length));
  function exchange(j, id, date=new Date(), random=Math.random) {
    const fail=message=>({ok:false,message});
    if (!eligible(j)) return fail('Receive the Sacred Bubble first.');
    if (!available(j,date)) return fail('Your daily tribute has already been accepted. Return tomorrow.');
    if (!Object.hasOwn(YuzuPondFishing.fish,id)) return fail('Choose a fish.');
    const fish=YuzuPondFishing.fish[id], inv=YuzuPondFishing.normalize(j.pondFishing);
    if (!n(inv.counts[id])) return fail('You do not have this fish.');
    const w=weights[fish.grade];
    if (!w) return fail('Unknown fish rarity.');
    const caps=YuzuItems.inventoryCaps;
    const updated={...j, weapons:Array.isArray(j.weapons)?[...j.weapons]:[],
      fruits:{...j.fruits}, lights:{...j.lights},
      mushrooms:YuzuItems.normalizeMushrooms(j.mushrooms), honey:YuzuItems.normalizeHoney(j.honey),
      ranged:YuzuRanged.normalize(j.ranged)};
    const rewards=[];
    function candidates(grade,index){
      const g=YuzuItems.grades[grade], m=YuzuItems.mushrooms[grade], h=YuzuItems.honey[grade];
      const lightKey=lightKeys[index], l=YuzuItems.lightSources[lightKey];
      const list=[];
      if(g&&updated.weapons.length<caps.weapons)list.push({kind:'weapon',key:grade,name:g.weapon,icon:'⚔️',color:g.color,apply:()=>updated.weapons.push({grade,uses:g.uses})});
      if(g&&n(updated.fruits[grade])<caps.fruits)list.push({kind:'fruit',key:grade,name:g.fruit,icon:'🍋',color:g.color,apply:()=>updated.fruits[grade]=n(updated.fruits[grade])+1});
      if(m&&n(updated.mushrooms[grade])<99)list.push({kind:'mushroom',key:grade,name:m.name,icon:'🍄',color:m.color,apply:()=>updated.mushrooms[grade]++});
      if(h&&n(updated.honey[grade])<caps.honey)list.push({kind:'honey',key:grade,name:h.name,icon:'🍯',color:h.color,apply:()=>updated.honey[grade]++});
      if(l&&n(updated.lights[lightKey])<caps.lights)list.push({kind:'light',key:lightKey,name:l.name,icon:l.icon,color:l.color,apply:()=>updated.lights[lightKey]=n(updated.lights[lightKey])+1});
      for (const type of YuzuRanged.types) {
        const ammo = YuzuRanged.ammo(type, grade);
        if (updated.ranged[type][grade] < YuzuRanged.cap) list.push({kind:type,key:grade,name:ammo.name,icon:ammo.icon,color:ammo.color,apply:()=>YuzuRanged.addAmmo(updated,type,grade,1)});
      }
      return list;
    }
    for(let i=0;i<3;i++){
      const groups=tiers.map((grade,index)=>({weight:w[index],items:candidates(grade,index)})).filter(g=>g.weight>0&&g.items.length);
      const total=groups.reduce((sum,g)=>sum+g.weight,0);
      if(!total)return fail('Make room in your inventory for three rewards first. No fish was consumed.');
      let roll=Math.max(0,Math.min(0.999999999,random()))*total;
      let group=groups[groups.length-1];
      for(const g of groups){roll-=g.weight;if(roll<0){group=g;break;}}
      const item=group.items[randomIndex(group.items.length,random)];
      item.apply();
      rewards.push({name:item.name,icon:item.icon,color:item.color,kind:item.kind,key:item.key});
    }
    inv.counts[id]--;
    updated.pondFishing={...j.pondFishing,...inv};
    updated.fishKingTributeDate=YuzuPondFishing.localDay(date);
    updated.fishKingTributeRewards=rewards.map(r=>r.icon+' '+r.name);
    return {ok:true,journal:updated,rewards};
  }
  return {eligible,available,lastDate,exchange};
})();
