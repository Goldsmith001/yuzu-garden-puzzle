// The Guardian's Garden — permanent postgame growth, independent of tree HP.
const YuzuPersonalGarden = (() => {
  'use strict';
  const KEY = 'yuzuyuGardenJournal';
  const MAX = 1000;
  const stages = [[0,'Planted Seed'],[100,'Young Sapling'],[300,'Awakened Tree'],[600,'Sacred Blossom'],[1000,'Guardian’s Sanctuary']];
  const grades = ['common','uncommon','rare','epic','legendary'];
  const count = v => Number.isSafeInteger(v) && v >= 0 ? v : 0;
  const unlocked = j => j?.finaleBosses?.[9]?.hp === 0 && j.finaleBosses[9].victorySeen === true;
  function normalize(saved) {
    const planted = saved?.planted === true;
    return { planted, growth: planted ? Math.min(MAX,count(saved.growth)) : 0,
      wateredOn: planted && /^\d{4}-\d{2}-\d{2}$/.test(saved?.wateredOn || '') ? saved.wateredOn : '',
      akumaStorySeen: planted && saved?.akumaStorySeen === true };
  }
  function day(now = new Date()) {
    return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
  }
  function stage(saved) {
    const s = normalize(saved);
    if (!s.planted) return {level:0,name:'Unplanted Clearing',next:0};
    const i = stages.findLastIndex(([goal])=>s.growth>=goal);
    return {level:i+1,name:stages[i][1],next:stages[i+1]?.[0] ?? MAX};
  }
  function addGrowth(j, amount) {
    const s = normalize(j.personalGarden);
    if (!unlocked(j) || !s.planted || !Number.isSafeInteger(amount) || amount<=0) return 0;
    const gain=Math.min(MAX-s.growth,amount);
    j.personalGarden={...s,growth:s.growth+gain};
    return gain;
  }
  function puzzle(j,size,treeHP) {
    return treeHP>=600 ? addGrowth(j,({3:1,4:2,5:3})[size]) : 0;
  }
  function read() {
    const j=JSON.parse(localStorage.getItem(KEY)||'{}');
    if (!j || typeof j!=='object' || Array.isArray(j)) throw Error('Invalid garden journal');
    return j;
  }
  function offerings(j) {
    const result=[];
    for (const [grade, item] of Object.entries(YuzuItems.mushrooms)) {
      const rate=grades.indexOf(grade)+1;
      if(rate>0) result.push({id:'mushroom:'+grade,name:item.name,count:count(j.mushrooms?.[grade]),rate});
    }
    const pond=YuzuPondFishing.normalize(j.pondFishing);
    for(const [id,fish] of Object.entries(YuzuPondFishing.fish)){
      const rate=(grades.indexOf(fish.grade)+1)*2;
      if(rate>0) result.push({id:'fish:'+id,name:fish.name,count:count(pond.counts[id]),rate});
    }
    result.push({id:'crystals',name:'500 Sacred Crystals',count:Math.floor(count(j.sacredCrystals)/500),rate:10});
    return result;
  }
  function act(j,id,quantity=1,now=new Date()) {
    if(!unlocked(j)) throw Error('Complete the final victory first.');
    const s=normalize(j.personalGarden);
    if(id==='plant'){
      if(s.planted)throw Error('Your seed is already planted.');
      j.personalGarden={planted:true,growth:0,wateredOn:''};
      return 'The Sacred Yuzu Seed has been planted!';
    }
    if(!s.planted) throw Error('Plant your seed first.');
    if(s.growth>=MAX) throw Error('Your tree is fully grown.');
    if(id==='water'){
      if(s.wateredOn>=day(now))throw Error('Your tree has already been watered today.');
      j.personalGarden={...s,wateredOn:day(now)};
      return '+'+addGrowth(j,5)+' Growth · Your tree has been watered.';
    }
    const offer=offerings(j).find(o=>o.id===id);
    if(!offer || !Number.isSafeInteger(quantity) || quantity<1 || quantity>offer.count || quantity>Math.ceil((MAX-s.growth)/offer.rate))throw Error('Invalid offering or insufficient inventory.');
    const [kind,key]=id.split(':');
    if(kind==='mushroom') j.mushrooms={...j.mushrooms,[key]:offer.count-quantity};
    else if(kind==='fish'){
      j.pondFishing=YuzuPondFishing.normalize(j.pondFishing);
      j.pondFishing.counts[key]-=quantity;
    }else if(kind==='crystals')j.sacredCrystals-=quantity*500;
    return '+'+addGrowth(j,quantity*offer.rate)+' Growth · Offering accepted.';
  }
  function perform(id,quantity){
    const j=read(),message=act(j,id,quantity);
    localStorage.setItem(KEY,JSON.stringify(j));
    return message;
  }
  return {MAX,normalize,unlocked,day,stage,addGrowth,puzzle,read,offerings,act,perform};
})();
