const YuzuWolfCombat=(()=>{
'use strict';
const LIMIT=100,CHECK=300000,BRIBE=1000,GOLDEN_FINAL=89,KEY='yuzuyuGardenJournal',cards=[3,6,9];
const int=(v,a,b,d)=>Number.isSafeInteger(v)?Math.max(a,Math.min(b,v)):d;
const fail=message=>({ok:false,message});
const FARMER_REWARD=250,FARMER_BONUS=1000;
const FIRE_TRAVEL=15*60*1000,FIRE_WATER=20*60*1000;
function normalizeFire(v,defeated,delivered){
 if(!v||defeated<30||delivered<3)return null;
 if(v.stage==='complete')return {stage:'complete',endsAt:0,fish:Array.isArray(v.fish)?v.fish.filter(x=>typeof x==='string'&&x.length<40).slice(0,5):[]};
 if(defeated!==30||!['travel','water'].includes(v.stage)||!Number.isSafeInteger(v.endsAt)||v.endsAt<=0)return null;
 return {stage:v.stage,endsAt:v.endsAt,fish:[]};
}
function normalizeFarmer(v,defeated){
 const eligible=defeated>=7;
 const accepted=eligible&&v?.accepted===true;
 return {introduced:eligible&&(accepted||v?.introduced===true),accepted,
  delivered:accepted?int(v?.delivered,0,Math.floor(defeated/10),0):0,
  fire:normalizeFire(v?.fire,defeated,accepted?int(v?.delivered,0,Math.floor(defeated/10),0):0)};
}
function farmerStatus(s){
 const defeated=int(s?.defeated,0,LIMIT,0);
 const f=normalizeFarmer(s?.farmer,defeated);
 const earned=Math.floor(defeated/10);
 const fire=normalizeFire(s?.farmer?.fire,defeated,f.delivered);
 const fireAvailable=defeated===30&&f.accepted&&f.delivered===2&&!s?.found&&!s?.nextAt&&!fire;
 const fireActive=!!fire&&fire.stage!=='complete';
 return {...f,fire,fireAvailable,fireActive,unlocked:defeated>=7,earned,meat:earned-f.delivered,complete:f.delivered===10};
}
function farmerAction(action,now=Date.now(),random=Math.random){
 const {j,s}=load(now),f=farmerStatus(s);
 if(!allowed(j)||!f.unlocked)return fail('The farmer is not available yet.');
 if(action==='fire-water'||action==='fire-claim'){
  const fire=f.fire;
  if(!f.fireActive||s.found||s.nextAt||s.pending||fire.stage!==(action==='fire-water'?'travel':'water'))return fail('This stage is not available.');
  if(now<fire.endsAt)return fail('This task is not finished yet.');
  if(action==='fire-water'){
   s.farmer.fire={stage:'water',endsAt:now+FIRE_WATER,fish:[]};save(j,s);
   return {ok:true,message:'The villagers are gathering water.'};
  }
  if(typeof YuzuPondFishing==='undefined')return fail('The fish inventory is not loaded. Reload the game after installing pond-fishing.js.');
  const model=YuzuPondFishing, inv=model.normalize(j.pondFishing), received=[];
  for(let i=0;i<5;i++){
   const choices=Object.entries(model.fish).filter(([id,item])=>inv.counts[id]<Number.MAX_SAFE_INTEGER&&item.chance>0);
   if(!choices.length)return fail('Your fish inventory is full. Make room and return.');
   let roll=Math.min(.999999999,Math.max(0,random()))*choices.reduce((sum,[,item])=>sum+item.chance,0);
   let id=choices[choices.length-1][0];
   for(const [key,item] of choices){roll-=item.chance;if(roll<0){id=key;break;}}
   inv.counts[id]++;if(!inv.discovered.includes(id))inv.discovered.push(id);
   received.push(id);
  }
  j.pondFishing={...j.pondFishing,...inv};
  s.farmer.fire={stage:'complete',endsAt:0,fish:received};save(j,s);
  return {ok:true,fish:received,message:'Received 5 fish!'};
 }
 if(action==='accept'){
  if(f.accepted)return fail('The quest has already been accepted.');
  s.farmer.introduced=true;s.farmer.accepted=true;save(j,s);
  return {ok:true,message:'Bring me meat from the wolves. Every piece counts!'};
 }
 if(action!=='deliver'||!f.accepted||f.complete||f.meat<1||f.fireActive)return fail('No Wolf Meat to deliver.');
 // The second delivery leads into the next normal encounter, never a new wolf.
 const ambush=s.defeated===20&&f.delivered===1&&!s.found&&!s.nextAt;
 if((ambush||f.fireAvailable)&&s.pending)return fail('Choose the next wolf’s HP card before meeting the farmer.');
 const reward=FARMER_REWARD+(f.delivered===9?FARMER_BONUS:0);
 const balance=int(j.sacredCrystals,0,Number.MAX_SAFE_INTEGER,0);
 if(balance>Number.MAX_SAFE_INTEGER-reward)return fail('Your crystal balance cannot hold the reward.');
 s.farmer.delivered++;j.sacredCrystals=balance+reward;
 if(ambush){s.found=true;s.nextAt=0;s.hp=s.maxHP;}
 if(f.fireAvailable)s.farmer.fire={stage:'travel',endsAt:now+FIRE_TRAVEL,fish:[]};
 save(j,s);
 const lines=[
  'Good! Now we can make a proper meal.',
  'Take a look at this fur! How soft and pleasant to touch.',
  'You keep your word, traveler. I appreciate that.',
  'We have started drying the meat for winter.',
  'Halfway there! The village is beginning to hope again.',
  'The cold winds are coming. We needed this.',
  'Our storehouse is finally looking less empty.',
  'You have done more for us than you realize.',
  'Just one more, traveler. We are almost ready.',
  'Ten pieces! We have enough food for winter. Thank you, traveler.'
 ];
 return {ok:true,reward,ambush,fireStarted:f.fireAvailable,message:'Farmer: '+lines[s.farmer.delivered-1]+' +'+reward+' Sacred Crystals.'};
}
const rewardTypes=['weapons','arrows','shurikens','fruits','honey','mushrooms'];
const grades=['common','uncommon','rare','epic','legendary'];
function normalizeReward(v,defeated){
 if(!v||v.level!==defeated||defeated<1)return null;
 return {level:defeated,crystals:int(v.crystals,0,100000,0),items:Array.isArray(v.items)?v.items.filter(r=>rewardTypes.includes(r?.type)&&grades.includes(r?.grade)).slice(0,11).map(r=>({type:r.type,grade:r.grade})):[],skipped:int(v.skipped,0,11,0),paid:int(v.paid,0,BRIBE,0)};
}
function rewardPlan(level){
 const tier=Math.floor(level/10),mult=level%10===0?2:1;
 return {crystals:50*(tier+1)*mult,count:Math.min(5,1+Math.floor(tier/2))*mult,
 weights:tier===0?[70,20,7,2,1]:tier===1?[45,30,18,5,2]:tier<=3?[25,30,25,15,5]:[10,20,30,28,12]};
}
function hasSpace(j,type,grade){
 if(type==='weapons')return (Array.isArray(j.weapons)?j.weapons.length:0)<YuzuItems.inventoryCaps.weapons;
 if(type==='arrows'||type==='shurikens')return YuzuRanged.normalize(j.ranged)[type][grade]<YuzuRanged.cap;
 const cap=type==='mushrooms'?99:YuzuItems.inventoryCaps[type];
 const count=j[type]?.[grade]??0;
 return Number.isSafeInteger(count)&&count>=0&&count<cap;
}
function itemLabel(item){
 const {type,grade}=item,g=YuzuItems.grades[grade];
 if(type==='weapons')return g.weapon;
 if(type==='fruits')return g.fruit;
 if(type==='arrows'||type==='shurikens')return YuzuRanged.ammo(type,grade).name;
 return YuzuItems[type][grade].name;
}
function award(j,level,random=Math.random){
 const plan=rewardPlan(level),weights=plan.weights.slice(),items=[];
 // Fortune moves one percentage point between common and rare, keeping the total 100%.
 const delta=typeof YuzuFortune!=='undefined'?Math.round(100*YuzuFortune.getStatus(j.fortune).modifier):0;
 weights[0]-=delta;weights[2]+=delta;
 // One additional mushroom on every actual victory, drawn using the
 // same rarity weights and fortune modifier. Reserve it before random
 // loot so an existing random mushroom cannot fill the final space.
 const mushroomGrades=grades.map((grade,k)=>({grade,weight:weights[k]}))
  .filter(x=>x.weight>0&&hasSpace(j,'mushrooms',x.grade));
 if(mushroomGrades.length){
  let roll=random()*mushroomGrades.reduce((n,x)=>n+x.weight,0),chosen=mushroomGrades[mushroomGrades.length-1];
  for(const entry of mushroomGrades){roll-=entry.weight;if(roll<0){chosen=entry;break;}}
  const grade=chosen.grade;
  j.mushrooms={...j.mushrooms,[grade]:(j.mushrooms?.[grade]||0)+1};
  items.push({type:'mushrooms',grade});
 }
 for(let i=0;i<plan.count;i++){
  const available=grades.map((grade,k)=>({grade,weight:weights[k],types:rewardTypes.filter(t=>hasSpace(j,t,grade))})).filter(x=>x.types.length&&x.weight>0);
  if(!available.length)break;
  let roll=random()*available.reduce((n,x)=>n+x.weight,0),chosen=available[available.length-1];
  for(const entry of available){roll-=entry.weight;if(roll<0){chosen=entry;break;}}
  const grade=chosen.grade,type=chosen.types[Math.min(chosen.types.length-1,Math.floor(random()*chosen.types.length))];
  if(type==='arrows'||type==='shurikens'){if(!YuzuRanged.addAmmo(j,type,grade,1))continue;}
  else if(type==='weapons'){if(!Array.isArray(j.weapons))j.weapons=[];j.weapons.push({grade,uses:YuzuItems.grades[grade].uses});}
  else {j[type]={...j[type],[grade]:(j[type]?.[grade]||0)+1};}
  items.push({type,grade});
 }
 const before=int(j.sacredCrystals,0,Number.MAX_SAFE_INTEGER,0);
 j.sacredCrystals=Math.min(Number.MAX_SAFE_INTEGER,before+plan.crystals);
 return {level,crystals:j.sacredCrystals-before,items,skipped:plan.count+1-items.length};
}
function renderStats(j){
 const page=document.getElementById('journal-statistics');if(!page)return;
 let section=document.getElementById('journalWolfDenSection');
 if(!section){
  section=document.createElement('section');section.id='journalWolfDenSection';section.style.cssText='margin:16px 0 20px;text-align:center;';
  const label=document.createElement('div');label.id='journalWolfDenText';label.style.cssText='font-weight:bold;font-size:1.05rem;color:#48622c;margin-bottom:6px;line-height:1.3;';
  const track=document.createElement('div');track.id='journalWolfDenTrack';track.style.cssText='height:18px;border:1px solid #b8bd78;border-radius:999px;background:#dcd4b9;overflow:hidden;width:100%;box-sizing:border-box;';
  track.setAttribute('role','progressbar');track.setAttribute('aria-label','Wolf’s Den progress');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');
  const fill=document.createElement('div');fill.id='journalWolfDenFill';fill.style.cssText='height:100%;width:0%;border-radius:999px;background:linear-gradient(#a6ca70,#638e43);';
  track.append(fill);section.append(label,track);
  const campaign=document.getElementById('journalCampaignSection'),list=document.getElementById('journalDungeonStats');
  if(campaign?.parentNode)campaign.insertAdjacentElement('afterend',section);else if(list?.parentNode)list.parentNode.insertBefore(section,list);else page.append(section);
 }
 const count=int(j.wolfDen?.defeated,0,100,0);
 const finale=j.wolfDen?.robinHood;
 const title=finale?.phase==='complete'&&finale.outcome==='combat'?' · The Wolf King':'';
 document.getElementById('journalWolfDenText').textContent='🐺 Wolf’s Den — '+count+' / 100 wolves cleared'+(finale?.phase==='complete'?' · Granny rescued'+title:'');
 document.getElementById('journalWolfDenFill').style.width=count+'%';
 document.getElementById('journalWolfDenTrack').setAttribute('aria-valuenow',String(count));
 const f=farmerStatus(j.wolfDen);
 let quest=document.getElementById('journalWolfFarmerQuest');
 if(!quest&&f.unlocked){
  quest=document.createElement('section');quest.id='journalWolfFarmerQuest';
  quest.style.cssText='margin:10px 0 16px;text-align:center;color:#48622c;font-weight:bold;';
  const label=document.createElement('div');label.id='journalWolfFarmerLabel';
  const track=document.createElement('progress');track.id='journalWolfFarmerProgress';
  track.max=10;track.style.cssText='width:100%;height:18px;accent-color:#779b49;';
  track.setAttribute('aria-label','Food for Winter deliveries');
  quest.append(label,track);section.insertAdjacentElement('afterend',quest);
 }
 if(quest){
  quest.hidden=!f.unlocked;
  document.getElementById('journalWolfFarmerLabel').textContent='Food for Winter — '+f.delivered+' / 10 delivered · Wolf Meat: '+f.meat+(f.complete?' · Complete':f.accepted?'':' · Quest available');
  document.getElementById('journalWolfFarmerProgress').value=f.delivered;
 }
}
function shuffledCards(){
 const order=cards.slice();for(let i=2;i>0;i--){const k=Math.floor(Math.random()*(i+1));[order[i],order[k]]=[order[k],order[i]];}return order;
}
// The final encounter has its own phase; the existing 100-wolf count never changes.
function normalizeRobin(v,defeated,paid){
 if(defeated!==LIMIT)return null;
 const phase=['decision','battle','ending','complete'].includes(v?.phase)?v.phase:'ready';
 if(phase==='ending'||phase==='complete'){
  const outcome=v?.outcome==='peaceful'&&paid?'peaceful':v?.outcome==='combat'?'combat':null;
  if(outcome)return {phase,outcome};
  return {phase:'ready',outcome:null};
 }
 return {phase,outcome:null};
}
function robinHP(paid){return paid?1500:2000;}
function normalize(v={},now=Date.now()){
 const defeated=int(v?.defeated,0,LIMIT,0);
 // Older releases ended at 30, 60 or 90 before drawing the next card.
 // Preserve every existing HP increment, and open that missing card once.
 const oldPending=v?.pending===true||defeated===30||defeated===60||defeated===90||defeated===LIMIT;
 const cardedThrough=int(v?.cardedThrough,Math.max(0,defeated-1),defeated,Math.max(0,defeated-(oldPending?1:0)));
 const pending=defeated>0&&defeated<LIMIT&&cardedThrough<defeated;
 const upgrades=cardedThrough;
 const wolfMaxHP=50+int((v?.robinHood?.phase==='battle'&&Number.isSafeInteger(v?.wolfMaxHP)?v.wolfMaxHP:v?.maxHP)-50,3*upgrades,9*upgrades,3*upgrades);
 const order=Array.isArray(v?.cards)&&v.cards.length===3&&cards.every(x=>v.cards.includes(x))?v.cards.slice():null;
 // Earlier versions stored payment only in the most recent receipt.
 // Honor any still-verifiable legacy payment; never invent lost history.
 const lastReward=normalizeReward(v?.lastReward,defeated);
 const goldenWolfPaid=defeated>=80&&(v?.goldenWolfPaid===true||
  (lastReward?.level>=80&&lastReward.level<=GOLDEN_FINAL&&lastReward.paid===BRIBE));
 const robinHood=normalizeRobin(v?.robinHood,defeated,goldenWolfPaid);
 const robinBattle=robinHood?.phase==='battle';
 const maxHP=robinBattle?robinHP(goldenWolfPaid):wolfMaxHP;
 const found=robinBattle||defeated<LIMIT&&!pending&&v?.found===true;
 return {defeated,goldenWolfPaid,robinHood,wolfMaxHP,farmer:normalizeFarmer(v?.farmer,defeated),cardedThrough,maxHP,hp:found?int(v?.hp,1,maxHP,maxHP):maxHP,found,pending,cards:pending?order:null,
 nextAt:!found&&!pending&&defeated<LIMIT&&Number.isSafeInteger(v?.nextAt)&&v.nextAt>0?Math.min(v.nextAt,now+CHECK):0,
 lastReward,
 turns:found?int(v?.turns,0,Number.MAX_SAFE_INTEGER-1,0):0,
 bleed:found&&defeated>=39&&defeated<49?int(v?.bleed,0,3,0):0,
 minionHP:found&&defeated>=59&&defeated<69?int(v?.minionHP,0,Math.ceil(maxHP*.15),0):0,
 trap:found&&defeated>=89&&defeated<99?int(v?.trap,0,2,0):0,
 coating:found?YuzuEnchantments.normalizeActive(v?.coating):null,honey:found?YuzuItems.normalizeHoneyEffect(v?.honey):null};
}
function load(now=Date.now()){
 const j=YuzuWolfDen.read(),s=normalize(j.wolfDen,now),level=s.robinHood?.phase==='battle'?101:Math.min(LIMIT,s.defeated+1),tier=Math.floor(level/10);
 j.playerHP=int(j.playerHP,0,100,100);if(!j.playerHP){s.coating=null;s.honey=null;s.bleed=0;s.trap=0;}
 if(level===101)return {j,s,b:{level,damage:14,rate:0,name:"Robin Hood in Wolf’s Fur",image:"robin-hood/robin-hood.webp"}};
 return {j,s,b:{level,damage:3+tier,rate:level<=20?.5:level<=40?.45:level<=60?.40:level<=80?.35:.30,name:['Grey Wolf','Brown Wolf','Armored Wolf','Crystal Wolf','Bloodfang Wolf','Mirror Wolf','Spirit Wolf','Chaos Wolf','Golden Wolf','Shadow Wolf','Crimson Wolf'][tier],image:['grey','brown','armored','crystal','bloodfang','mirror','spirit','chaos','golden','shadow','crimson'][tier]+'.webp'}};
}
function save(j,s){j.wolfDen=s;localStorage.setItem(KEY,JSON.stringify(j))}
const allowed=j=>j.wolfDenIntroSeen===true;
function status(now=Date.now(),random=Math.random){
 const {j,s,b}=load(now);
 if(allowed(j)&&s.pending&&!s.cards){s.cards=shuffledCards();save(j,s);}
 if(allowed(j)&&s.nextAt&&now>=s.nextAt){
 const checks=Math.min(1000,Math.floor((now-s.nextAt)/CHECK)+1);
 for(let i=0;i<checks;i++){if(random()<b.rate){s.found=true;s.nextAt=0;break;}s.nextAt+=CHECK;}
 if(!s.found&&s.nextAt<=now)s.nextAt=now+CHECK;save(j,s);
 }
 return {j,s,b,allowed:allowed(j)};
}
function start(now=Date.now()){
 const {j,s}=load(now);if(!allowed(j)||s.defeated>=LIMIT||s.pending||s.found||s.nextAt)return fail('A new hunt cannot start yet.');
 const f=farmerStatus(s);if(f.unlocked&&(!f.accepted||f.meat>0||f.fireActive))return fail('Speak to the farmer before continuing the hunt.');
 s.nextAt=now+CHECK;save(j,s);return {ok:true,message:'Searching for Granny…'};
}
function choose(i){
 const {j,s}=load();if(!allowed(j)||!s.pending||!s.cards||!Number.isInteger(i)||i<0||i>2)return fail('No card available.');
 const extra=s.cards[i];s.maxHP+=extra;s.hp=s.maxHP;s.pending=false;s.cards=null;s.cardedThrough=s.defeated;save(j,s);return {ok:true,message:'Next wolf gains '+extra+' HP.'};
}
function beginRobin(){
 const {j,s}=load();
 if(!allowed(j)||s.defeated!==LIMIT||s.robinHood?.phase!=='ready')return fail('The final confrontation is unavailable.');
 s.robinHood={phase:'decision',outcome:null};save(j,s);return {ok:true};
}
function completeRobin(j,s,peaceful){
 const plan=YuzuRobinHoodStory.plan({peaceful,paidGoldenWolf:s.goldenWolfPaid});
 const balance=int(j.sacredCrystals,0,Number.MAX_SAFE_INTEGER,0);
 if(balance<plan.crystalCost)return fail('You need 5,000 Sacred Crystals.');
 if(plan.bow&&typeof YuzuRanged.grantLegacy!=='function')return fail('Install the Legacy bow update before continuing.');
 if(plan.bow)YuzuRanged.grantLegacy(j);
 j.sacredCrystals=Math.min(Number.MAX_SAFE_INTEGER,balance-plan.crystalCost+plan.crystalReward);
 s.robinHood={phase:'ending',outcome:plan.ending};
 s.found=false;s.hp=s.wolfMaxHP;s.maxHP=s.wolfMaxHP;s.turns=0;s.nextAt=0;s.coating=null;s.honey=null;s.bleed=0;s.trap=0;s.minionHP=0;
 return {ok:true,message:'Granny is free!'+(plan.bow?' Robin Hood’s Legacy and 2,000 Sacred Crystals received.':'')+(plan.wolfKing?' Title: The Wolf King.':'')};
}
function chooseRobin(choice){
 const {j,s}=load();
 if(!allowed(j)||s.defeated!==LIMIT||s.robinHood?.phase!=='decision')return fail('This choice is no longer available.');
 if(choice==='peace'){
  if(!s.goldenWolfPaid)return fail('Robin Hood will not accept an offer.');
  const result=completeRobin(j,s,true);if(result.ok)save(j,s);return result;
 }
 if(choice!=='fight')return fail('Unknown choice.');
 s.robinHood={phase:'battle',outcome:null};s.wolfMaxHP=s.maxHP;s.maxHP=robinHP(s.goldenWolfPaid);
 s.hp=s.maxHP;s.found=true;s.turns=0;s.coating=null;s.honey=null;save(j,s);return {ok:true,message:'The final battle begins.'};
}
function finishRobin(){
 const {j,s}=load();
 if(!allowed(j)||s.robinHood?.phase!=='ending')return fail('No ending to finish.');
 s.robinHood.phase='complete';save(j,s);return {ok:true};
}
function warning(s,b){
 if(b.level===101){
  if((s.turns+1)%4===0)return 'Arrow Rain incoming — 24 damage on sword retaliation.';
  return s.hp<=s.maxHP*.25?'Last Stand — 18 damage on sword retaliation.':'Master Archer — 14 damage on sword retaliation.';
 }

 if(s.trap)return 'Shadow trap — '+s.trap+' turns · attacks and healing blocked!';
 if(b.level>=30&&b.level<40&&s.turns<3)return 'Crystal shield — immune for '+(3-s.turns)+' turns.';
 if(b.level>=20&&b.level<30)return s.turns%2===0?'Sword parry — use arrows or shuriken.':'Ranged parry — use a sword.';
 if(b.level>=40&&b.level<50&&s.bleed)return 'Bleeding — '+s.bleed+' turns · healing blocked!';
 if(b.level>=60&&b.level<70&&s.minionHP)return 'Spirit minion — '+s.minionHP+' / '+Math.ceil(s.maxHP*.15)+' HP · intercepts attacks.';
 if((s.turns+1)%4===0){
  if(b.level>=10&&b.level<20)return 'Double attack incoming!';
  if(b.level>=40&&b.level<50)return 'Bloodfang bite incoming — may inflict bleeding.';
  if(b.level>=50&&b.level<60)return 'Mirror stance — reflects 25% of sword damage.';
  if(b.level>=60&&b.level<70)return 'Spirit summon incoming!';
  if(b.level>=70&&b.level<80)return 'Chaos dice — the next attack rolls for 25–150% direct damage.';
  if(b.level>=90&&b.level<100)return 'Shadow trap incoming!';
  if(b.level===100)return 'Blood Drain incoming — 20 damage before protection, heals the wolf by damage dealt.';
 }
 return '';
}
function blocked(s,b,ranged){return s.trap>0||b.level>=30&&b.level<40&&s.turns<3||b.level>=20&&b.level<30&&(s.turns%2===0?!ranged:ranged)}
function canWait(s,b){return s.trap>0||b.level>=20&&b.level<30||b.level>=30&&b.level<40&&s.turns<3||b.level>=40&&b.level<50&&s.bleed>0}
function bleedTick(j,s,messages){
 if(!s.bleed)return;
 const hit=Math.min(j.playerHP,3);j.playerHP-=hit;s.bleed--;
 messages.push('Bleeding — '+hit+' HP lost.'+(s.bleed===0?' Bleeding ended.':''));
}
function clearIfDefeated(j,s){if(!j.playerHP){s.coating=null;s.honey=null;s.bleed=0;s.trap=0;}}
function victory(s){
 s.defeated++;s.hp=s.maxHP;s.found=false;s.turns=0;s.nextAt=0;s.coating=null;s.honey=null;s.bleed=0;s.trap=0;s.minionHP=0;s.pending=s.defeated<LIMIT;
 s.cards=s.pending?shuffledCards():null;
}
function retaliate(j,s,b,minion=false){
 const drain=b.level===100&&s.turns%4===0,double=b.level>=10&&b.level<20&&s.turns%4===0;
 let incoming=b.level===101?(s.turns%4===0?24:s.hp<=s.maxHP*.25?18:14):drain?20:(minion?3:b.damage)*(double?2:1),before=incoming;
 if(s.honey){const h=YuzuItems.honey[s.honey.grade];incoming=Math.max(1,Math.min(incoming-1,Math.round(incoming*(1-h.reduction))));if(--s.honey.remaining===0)s.honey=null;}
 const actual=Math.min(j.playerHP,incoming);j.playerHP-=actual;
 let extra='';
 if(drain&&actual>0){const healed=Math.min(s.maxHP-s.hp,actual);s.hp+=healed;extra=' Restored '+healed+' wolf HP.';}
 if(j.playerHP&&b.level>=40&&b.level<50&&s.turns%4===0){s.bleed=3;extra=' Bleeding inflicted for 3 turns.';}
 clearIfDefeated(j,s);
 return (b.level===101?(s.turns%4===0?'Arrow Rain':'Robin Hood counterattack'):minion?'Spirit minion counterattack':drain?'Blood Drain':double?'Double attack':'Wolf counterattack')+' — '+actual+' damage.'+(before>incoming?' Honey prevented '+(before-incoming)+' damage.':'')+extra;
}
function attack(token,random=Math.random){
 const {j,s,b}=load();if(!allowed(j)||!s.found||!j.playerHP)return fail('No active battle or player defeated.');
 if(b.level===101&&(typeof YuzuRobinHoodStory==='undefined'||s.goldenWolfPaid&&typeof YuzuRanged.grantLegacy!=='function'))return fail('Install the Robin Hood story and bow updates before fighting.');
 const ranged=YuzuRanged.isToken(token);if(blocked(s,b,ranged))return fail(warning(s,b));
 const target=s.minionHP>0?'minionHP':'hp',minion=target==='minionHP';
 let damage,messages=[],attackName='You',dice=0;
 if(ranged){const shot=YuzuRanged.consume(j,token);if(!shot)return fail('No usable ammunition.');damage=shot.damage;attackName=shot.name;}
 else{
 const w=j.weapons?.[token];if(!Number.isSafeInteger(token)||token<0||!w||!Object.hasOwn(YuzuItems.grades,w.grade)||!Number.isSafeInteger(w.uses)||w.uses<1||w.uses>YuzuItems.grades[w.grade].uses)return fail('No usable sword.');
 damage=YuzuStamina.strike(j,YuzuEnchantments.weaponDamage(w));
 const coating=YuzuEnchantments.attackCoating(w);if(coating){const info=YuzuEnchantments.describe(coating);s.coating={...coating,remaining:info.turns};delete w.coating;delete w.poisonGrade;messages.push(info.icon+' '+info.name+' activated!');}
 if(--w.uses===0)j.weapons.splice(token,1);
 }
 if(b.level>=70&&b.level<80&&(s.turns+1)%4===0){
  dice=Math.min(6,1+Math.floor(random()*6));damage=Math.max(1,Math.round(damage*dice/4));
 }
 damage=Math.min(s[target],damage);messages.unshift(attackName+' dealt '+damage+' damage!'+(dice?' 🎲 Rolled '+dice+' — '+(dice*25)+'% direct damage.':''));
 s[target]-=damage;s.turns++;
 if(!ranged&&s.coating){const info=YuzuEnchantments.describe(s.coating);
 if(info.type==='oil'){if(s.bleed)messages.push('Bleeding prevents healing.');else{let h=Math.min(100-j.playerHP,info.amount);j.playerHP+=h;messages.push(info.icon+' Restored '+h+' HP.');}}
 else{let bonus=Math.min(s[target],info.amount);s[target]-=bonus;if(bonus)messages.push(info.icon+' '+info.name+': +'+bonus+' damage.');}
 if(--s.coating.remaining===0)s.coating=null;}
 let enemy='No counterattack.';
 if(s.hp===0){
  if(b.level===101){const result=completeRobin(j,s,false);if(!result.ok)return result;messages.push(result.message);}
  else{victory(s);s.lastReward=award(j,b.level);messages.push('Wolf defeated!');if(b.level%10===0)messages.push('Wolf Meat ×1 collected for the farmer.');}
 }
 else{
  // Existing bleeding ticks before a new retaliation. A lethal hit wins without retaliation or bleed.
  bleedTick(j,s,messages);
  if(minion&&s.minionHP===0)messages.push('Spirit minion defeated! No rewards.');
  if(j.playerHP&&!ranged&&(!minion||s.minionHP>0)){
   enemy=retaliate(j,s,b,minion);
   if(j.playerHP&&b.level>=50&&b.level<60&&s.turns%4===0){
    const reflected=Math.min(j.playerHP,Math.max(1,Math.round(damage*.25)));j.playerHP-=reflected;enemy+=' Mirror reflection — '+reflected+' damage.';
   }
  }
  if(j.playerHP&&b.level>=60&&b.level<70&&!minion&&s.turns%4===0){
   const healed=Math.min(s.maxHP-s.hp,Math.ceil(s.maxHP*.05));s.hp+=healed;s.minionHP=Math.ceil(s.maxHP*.15);
   messages.push('Spirit swap! Wolf restored '+healed+' HP and summoned a '+s.minionHP+' HP minion.');
  }
  if(j.playerHP&&b.level>=90&&b.level<100&&s.turns%4===0){s.trap=2;messages.push('Shadow trap! You cannot attack or heal for 2 turns.');}
  clearIfDefeated(j,s);
 }
 save(j,s);return {ok:true,attack:true,message:messages.join(' '),enemy};
}
function waitTurn(){
 const {j,s,b}=load();if(!allowed(j)||!s.found||!j.playerHP||!canWait(s,b))return fail('You cannot pass this turn.');
 const messages=['You waited out the wolf’s defense.'];s.turns++;
 if(s.trap){s.trap--;messages.push(s.trap?'Shadow trap — '+s.trap+' more turn.':'You broke free of the shadow trap.');}
 bleedTick(j,s,messages);
 const enemy=j.playerHP?retaliate(j,s,b):'No counterattack.';
 clearIfDefeated(j,s);save(j,s);return {ok:true,message:messages.join(' '),enemy};
}
function heal(grade){
 const {j,s}=load();if(!allowed(j)||!s.found)return fail('No active battle.');
 if(s.trap)return fail('The shadow trap prevents healing.');
 if(s.bleed)return fail('Bleeding prevents healing.');
 const r=YuzuStamina.eat(j,grade);if(!r.ok)return r;save(j,s);return {...r,enemy:'No counterattack.'};
}
function canBribe(j,s,b){
 return allowed(j)&&s.found===true&&j.playerHP>0&&b.level===GOLDEN_FINAL&&!s.goldenWolfPaid;
}
function bribe(){
 const {j,s,b}=load();if(!canBribe(j,s,b))return fail('The Golden Wolf has no offer right now.');
 const balance=int(j.sacredCrystals,0,Number.MAX_SAFE_INTEGER,0);
 if(balance<BRIBE)return fail('Not enough Sacred Crystals.');
 j.sacredCrystals=balance-BRIBE;s.goldenWolfPaid=true;victory(s);
 s.lastReward={level:b.level,crystals:0,items:[],skipped:0,paid:BRIBE};
 save(j,s);return {ok:true,message:'The Golden Wolf accepts '+BRIBE.toLocaleString('en-US')+' crystals and lets you pass. He will remember your kindness. No victory loot.'};
}
function honey(grade){
 const {j,s}=load();if(!allowed(j)||!s.found||!j.playerHP||s.honey)return fail('Honey cannot be used right now.');
 if(!Object.hasOwn(YuzuItems.honey,grade)||!(j.honey?.[grade]>0))return fail('No honey of this type.');
 const item=YuzuItems.honey[grade];j.honey[grade]--;s.honey={grade,remaining:item.turns};save(j,s);return {ok:true,message:item.name+' activated.',enemy:'No counterattack.'};
}
return {LIMIT,CHECK,BRIBE,GOLDEN_FINAL,canBribe,beginRobin,chooseRobin,finishRobin,FIRE_TRAVEL,FIRE_WATER,farmerStatus,farmerAction,normalize,status,start,choose,warning,blocked,canWait,attack,waitTurn,heal,honey,bribe,renderStats,rewardPlan,itemLabel};
})();
