const YuzuWolfCombat=(()=>{
'use strict';
const LIMIT=30,CHECK=300000,KEY='yuzuyuGardenJournal',cards=[3,6,9];
const int=(v,a,b,d)=>Number.isSafeInteger(v)?Math.max(a,Math.min(b,v)):d;
const fail=message=>({ok:false,message});
const rewardTypes=['weapons','arrows','shurikens','fruits','honey','mushrooms'];
const grades=['common','uncommon','rare','epic','legendary'];
function normalizeReward(v,defeated){
 if(!v||v.level!==defeated||defeated<1)return null;
 return {level:defeated,crystals:int(v.crystals,0,100000,0),items:Array.isArray(v.items)?v.items.filter(r=>rewardTypes.includes(r?.type)&&grades.includes(r?.grade)).slice(0,10).map(r=>({type:r.type,grade:r.grade})):[],skipped:int(v.skipped,0,10,0)};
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
 return {level,crystals:j.sacredCrystals-before,items,skipped:plan.count-items.length};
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
 document.getElementById('journalWolfDenText').textContent='🐺 Wolf’s Den — '+count+' / 100 wolves defeated';
 document.getElementById('journalWolfDenFill').style.width=count+'%';
 document.getElementById('journalWolfDenTrack').setAttribute('aria-valuenow',String(count));
}
function normalize(v={},now=Date.now()){
 const defeated=int(v?.defeated,0,LIMIT,0),pending=defeated>0&&defeated<LIMIT&&v?.pending===true;
 const upgrades=Math.max(0,defeated-(pending?1:0)-(defeated===LIMIT?1:0));
 const maxHP=50+int(v?.maxHP-50,3*upgrades,9*upgrades,3*upgrades);
 const found=defeated<LIMIT&&!pending&&v?.found===true;
 const order=Array.isArray(v?.cards)&&v.cards.length===3&&cards.every(x=>v.cards.includes(x))?v.cards.slice():cards.slice();
 return {defeated,maxHP,hp:found?int(v?.hp,1,maxHP,maxHP):maxHP,found,pending,cards:pending?order:null,
 nextAt:!found&&!pending&&defeated<LIMIT&&Number.isSafeInteger(v?.nextAt)&&v.nextAt>0?Math.min(v.nextAt,now+CHECK):0,
 lastReward:normalizeReward(v?.lastReward,defeated),
 turns:found?int(v?.turns,0,Number.MAX_SAFE_INTEGER-1,0):0,
 coating:found?YuzuEnchantments.normalizeActive(v?.coating):null,honey:found?YuzuItems.normalizeHoneyEffect(v?.honey):null};
}
function load(now=Date.now()){
 const j=YuzuWolfDen.read(),s=normalize(j.wolfDen,now),level=Math.min(LIMIT,s.defeated+1),tier=Math.floor(level/10);
 j.playerHP=int(j.playerHP,0,100,100);if(!j.playerHP){s.coating=null;s.honey=null;}
 return {j,s,b:{level,damage:3+tier,rate:level<=20?.5:.45,name:['Grey Wolf','Brown Wolf','Armored Wolf','Crystal Wolf'][tier],image:['grey','brown','armored','crystal'][tier]+'.webp'}};
}
function save(j,s){j.wolfDen=s;localStorage.setItem(KEY,JSON.stringify(j))}
const allowed=j=>j.wolfDenIntroSeen===true;
function status(now=Date.now(),random=Math.random){
 const {j,s,b}=load(now);
 if(allowed(j)&&s.nextAt&&now>=s.nextAt){
 const checks=Math.min(1000,Math.floor((now-s.nextAt)/CHECK)+1);
 for(let i=0;i<checks;i++){if(random()<b.rate){s.found=true;s.nextAt=0;break;}s.nextAt+=CHECK;}
 if(!s.found&&s.nextAt<=now)s.nextAt=now+CHECK;save(j,s);
 }
 return {j,s,b,allowed:allowed(j)};
}
function start(now=Date.now()){
 const {j,s}=load(now);if(!allowed(j)||s.defeated>=LIMIT||s.pending||s.found||s.nextAt)return fail('A new hunt cannot start yet.');
 s.nextAt=now+CHECK;save(j,s);return {ok:true,message:'Searching for Granny…'};
}
function choose(i){
 const {j,s}=load();if(!allowed(j)||!s.pending||!Number.isInteger(i)||i<0||i>2)return fail('No card available.');
 const extra=s.cards[i];s.maxHP+=extra;s.hp=s.maxHP;s.pending=false;s.cards=null;save(j,s);return {ok:true,message:'Next wolf gains '+extra+' HP.'};
}
function warning(s,b){
 if(b.level===30&&s.turns<3)return 'Crystal shield — immune for '+(3-s.turns)+' turns.';
 if(b.level>=20&&b.level<30)return s.turns%2===0?'Sword parry — use arrows or shuriken.':'Ranged parry — use a sword.';
 if(b.level>=10&&b.level<20&&(s.turns+1)%4===0)return 'Double attack incoming!';
 return '';
}
function blocked(s,b,ranged){return b.level===30&&s.turns<3||b.level>=20&&b.level<30&&(s.turns%2===0?!ranged:ranged)}
function victory(s){
 s.defeated++;s.hp=s.maxHP;s.found=false;s.turns=0;s.nextAt=0;s.coating=null;s.honey=null;s.pending=s.defeated<LIMIT;
 s.cards=s.pending?cards.slice():null;
 if(s.cards)for(let i=2;i>0;i--){const k=Math.floor(Math.random()*(i+1));[s.cards[i],s.cards[k]]=[s.cards[k],s.cards[i]];}
}
function retaliate(j,s,b){
 let incoming=b.damage*(b.level>=10&&b.level<20&&s.turns%4===0?2:1),double=incoming>b.damage,before=incoming;
 if(s.honey){const h=YuzuItems.honey[s.honey.grade];incoming=Math.max(1,Math.min(incoming-1,Math.round(incoming*(1-h.reduction))));if(--s.honey.remaining===0)s.honey=null;}
 const actual=Math.min(j.playerHP,incoming);j.playerHP-=actual;if(!j.playerHP){s.coating=null;s.honey=null;}
 return (double?'Double attack':'Wolf counterattack')+' — '+actual+' damage.'+(before>incoming?' Honey prevented '+(before-incoming)+' damage.':'');
}
function attack(token){
 const {j,s,b}=load();if(!allowed(j)||!s.found||!j.playerHP)return fail('No active battle or player defeated.');
 const ranged=YuzuRanged.isToken(token);if(blocked(s,b,ranged))return fail(warning(s,b));
 let damage,messages=[];
 if(ranged){const shot=YuzuRanged.consume(j,token);if(!shot)return fail('No usable ammunition.');damage=Math.min(s.hp,shot.damage);messages.push(shot.name+' dealt '+damage+' damage!');}
 else{
 const w=j.weapons?.[token];if(!Number.isSafeInteger(token)||token<0||!w||!Object.hasOwn(YuzuItems.grades,w.grade)||!Number.isSafeInteger(w.uses)||w.uses<1||w.uses>YuzuItems.grades[w.grade].uses)return fail('No usable sword.');
 damage=Math.min(s.hp,YuzuStamina.strike(j,YuzuEnchantments.weaponDamage(w)));messages.push('You dealt '+damage+' damage!');
 const coating=YuzuEnchantments.attackCoating(w);if(coating){const info=YuzuEnchantments.describe(coating);s.coating={...coating,remaining:info.turns};delete w.coating;delete w.poisonGrade;messages.push(info.icon+' '+info.name+' activated!');}
 if(--w.uses===0)j.weapons.splice(token,1);
 }
 s.hp-=damage;s.turns++;
 if(!ranged&&s.coating){const info=YuzuEnchantments.describe(s.coating);
 if(info.type==='oil'){let h=Math.min(100-j.playerHP,info.amount);j.playerHP+=h;messages.push(info.icon+' Restored '+h+' HP.');}
 else{let bonus=Math.min(s.hp,info.amount);s.hp-=bonus;if(bonus)messages.push(info.icon+' '+info.name+': +'+bonus+' damage.');}
 if(--s.coating.remaining===0)s.coating=null;}
 let enemy='No counterattack.';if(s.hp===0){victory(s);s.lastReward=award(j,b.level);messages.push('Wolf defeated!');}else if(!ranged)enemy=retaliate(j,s,b);
 save(j,s);return {ok:true,attack:true,message:messages.join(' '),enemy};
}
function waitTurn(){
 const {j,s,b}=load();if(!allowed(j)||!s.found||!j.playerHP||!warning(s,b)||b.level<20)return fail('You cannot pass this turn.');
 s.turns++;const enemy=retaliate(j,s,b);save(j,s);return {ok:true,message:'You waited out the wolf’s defense.',enemy};
}
function heal(grade){
 const {j,s}=load();if(!allowed(j)||!s.found)return fail('No active battle.');
 const r=YuzuStamina.eat(j,grade);if(!r.ok)return r;save(j,s);return {...r,enemy:'No counterattack.'};
}
function honey(grade){
 const {j,s}=load();if(!allowed(j)||!s.found||!j.playerHP||s.honey)return fail('Honey cannot be used right now.');
 if(!Object.hasOwn(YuzuItems.honey,grade)||!(j.honey?.[grade]>0))return fail('No honey of this type.');
 const item=YuzuItems.honey[grade];j.honey[grade]--;s.honey={grade,remaining:item.turns};save(j,s);return {ok:true,message:item.name+' activated.',enemy:'No counterattack.'};
}
return {LIMIT,CHECK,normalize,status,start,choose,warning,blocked,attack,waitTurn,heal,honey,renderStats,rewardPlan,itemLabel};
})();
