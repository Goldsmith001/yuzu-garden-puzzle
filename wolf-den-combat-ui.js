(()=>{
'use strict';
const $=id=>document.getElementById(id), E=YuzuWolfCombat;
let mode='hub',message='',lastKey='',bribeConfirm=false;
let cardEncounter=-1,cardReveal=false,cardBusy=false;
const cardDialog=$('huntCardDialog'),cardBox=$('huntCards'),cardResult=$('huntCardResult'),cardClose=$('huntCardClose');
function openCards(s){
 if(!s.pending||!s.cards||cardDialog.open)return;
 cardEncounter=s.defeated;cardReveal=false;
 cardBox.replaceChildren();
 cardResult.textContent='Choose a card. The next wolf gains +3, +6 or +9 HP.';
 cardClose.textContent='Maybe later';
 for(let i=0;i<3;i++){
  const card=button(cardBox,'?',()=>pickCard(i));
  card.className='hunt-fate-card';
  card.setAttribute('aria-label','Choose card '+(i+1));
 }
 cardDialog.showModal();
}
function pickCard(i){
 if(cardBusy||cardReveal||!cardDialog.open)return;
 cardBusy=true;
 try{
  const {s}=E.status();
  if(!s.pending||s.defeated!==cardEncounter||!s.cards){cardDialog.close();render(true);return;}
  // The engine commits the selected bonus before it is revealed.
  const result=E.choose(i);
  if(!result.ok){cardResult.textContent=result.message;return;}
  const extra=Number(/gains (\d+) HP/.exec(result.message)?.[1])||s.cards[i];
  message=result.message;
  cardReveal=true;
  Array.from(cardBox.children).forEach((card,index)=>{
   card.disabled=true;
   if(index===i){
    card.textContent='+'+extra+' HP';
    card.dataset.result=String(extra);
    card.setAttribute('aria-label','Next wolf gains '+extra+' HP');
   }
  });
  cardResult.textContent=result.message;
  cardClose.textContent='Continue';
  cardClose.focus({preventScroll:true});
  render(true);
 }catch(e){console.error(e);cardResult.textContent='Could not save your card. Try again.';}
 finally{cardBusy=false;}
}
$('huntPickCard').addEventListener('click',()=>{try{openCards(E.status().s);}catch(e){console.error(e);}});
cardClose.addEventListener('click',()=>cardDialog.close());
cardDialog.addEventListener('close',()=>{cardReveal=false;render(true);});

let inventoryCategory=0;
const inventoryTabs=$('huntWeaponsTab').parentElement;
const tabButtons=[$('huntWeaponsTab')];
for(const name of ['Arrows','Shurikens']){const el=document.createElement('button');el.type='button';el.textContent=name;el.setAttribute('aria-controls','huntWeapons');inventoryTabs.insertBefore(el,$('huntFoodsTab'));tabButtons.push(el);}
tabButtons.push($('huntFoodsTab'));tabButtons[0].textContent='Swords';tabButtons[3].textContent='Foods';
const tabStyle=document.createElement('style');tabStyle.textContent='.hunt-options [hidden]{display:none!important}.hunt-tabs button{min-width:0;padding-inline:3px}';document.head.append(tabStyle);
inventoryTabs.style.gridTemplateColumns='repeat(4,minmax(0,1fr))';
function selectInventory(category){
 inventoryCategory=Number(category);tabButtons.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===inventoryCategory)));
 $('huntWeapons').hidden=inventoryCategory===3;$('huntFoods').hidden=inventoryCategory!==3;
 for(const el of $('huntWeapons').querySelectorAll('button'))el.hidden=Number(el.dataset.category)!==inventoryCategory;
 const empty=$('huntWeapons').querySelector('.wolf-tab-empty');if(empty)empty.hidden=Array.from($('huntWeapons').querySelectorAll('button')).some(el=>!el.hidden);
}
tabButtons.forEach((el,i)=>el.addEventListener('click',()=>{selectInventory(i);$('huntWeapons').scrollTop=0;}));
function button(parent,label,fn,disabled=false,color=''){
 const el=document.createElement('button');el.type='button';el.textContent=label;el.disabled=disabled;
 if(color)el.style.color=color;
 el.addEventListener('click',fn);parent.append(el);return el;
}
const bribeButton=document.createElement('button'),bribeCancel=document.createElement('button');
for(const el of [bribeButton,bribeCancel]){el.type='button';el.className='hunt-action';el.hidden=true;}
bribeButton.id='huntBribe';bribeCancel.id='huntBribeCancel';bribeCancel.textContent='Cancel offer';
$('huntWait').insertAdjacentElement('afterend',bribeButton);bribeButton.insertAdjacentElement('afterend',bribeCancel);
bribeButton.addEventListener('click',()=>{if(!bribeConfirm){bribeConfirm=true;render(true);}else{bribeConfirm=false;execute(()=>E.bribe());}});
bribeCancel.addEventListener('click',()=>{bribeConfirm=false;render(true);});
function execute(fn,kind='auto'){
 bribeConfirm=false;
 try{const r=typeof YuzuCombatFeedback!=='undefined'?YuzuCombatFeedback.perform(fn,kind):fn();
 message=r.message+(r.enemy?' '+r.enemy:'');
 }catch(e){console.error(e);message='Could not save your action. Try again.';}
 render(true);
}
function hub({s,b}){
 $('huntCount').textContent='Wolves cleared — '+s.defeated+' / 100';
 $('huntProgress').value=s.defeated;
 const receipt=$('huntReward');receipt.hidden=!s.lastReward;
 if(s.lastReward){const r=s.lastReward;receipt.textContent=r.paid?'Golden Wolf passage · 💎 −'+r.paid.toLocaleString('en-US')+' crystals · No loot.':'Victory reward · 💎 +'+r.crystals.toLocaleString('en-US')+' crystals'+(r.items.length?' · '+r.items.map(E.itemLabel).join(', '):'')+(r.skipped?' · '+r.skipped+' items could not fit.':'');}
 else receipt.textContent='';
 $('huntStart').hidden=s.found||s.pending||!!s.nextAt||s.defeated>=E.LIMIT;
 $('huntEnter').hidden=!s.found;
 $('huntPickCard').hidden=!s.pending;
 if(s.pending){
 $('huntStatus').textContent='Choose a card for the next wolf’s HP. '+message;
 if(s.cards&&cardEncounter!==s.defeated)openCards(s);
 }else{
 if(cardDialog.open&&!cardReveal)cardDialog.close();
 if(s.defeated>=E.LIMIT)$('huntStatus').textContent='All 100 wolves cleared! Robin Hood awaits beyond the forest. The final confrontation comes in the next update.';
 else if(s.found)$('huntStatus').textContent=b.name+' — '+s.hp+' / '+s.maxHP+' HP. Ready to enter battle.';
 else if(s.nextAt){const sec=Math.max(0,Math.ceil((s.nextAt-Date.now())/1000));$('huntStatus').textContent='Next search check in '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+' · '+Math.round(b.rate*100)+'% encounter chance';}
 else $('huntStatus').textContent=b.name+' · Encounter '+b.level+' · '+s.maxHP+' HP · '+Math.round(b.rate*100)+'% each 5 minutes.';
 if(message)$('huntStatus').textContent+=' '+message;
 }
}
function battle({j,s,b},force){
 if(!s.found){mode='hub';bribeConfirm=false;$('huntBattle').hidden=true;$('wolfDenHub').hidden=false;hub({s,b});return;}
 $('huntBattle').style.backgroundImage='url("assets/wolf-den/wolves/'+b.image+'")';
 $('huntEnemyName').textContent=b.name+' — '+b.level+' / 100';
 const targetHP=s.minionHP||s.hp,targetMax=s.minionHP?Math.ceil(s.maxHP*.15):s.maxHP;
 $('huntEnemyHP').textContent=s.minionHP?'Minion: '+targetHP+' / '+targetMax+' HP · Wolf: '+s.hp+' / '+s.maxHP+' HP':s.hp+' / '+s.maxHP+' HP';
 $('huntEnemyBar').max=targetMax;$('huntEnemyBar').value=targetHP;
 $('huntWarning').textContent=E.warning(s,b)||'Base counterattack: '+b.damage+' damage';
 $('huntPlayerHP').textContent=j.playerHP+' / 100 HP';$('huntPlayerBar').value=j.playerHP;
 $('huntMessage').textContent=message||(!j.playerHP?'You have fallen. Restore HP with fruit or retreat.':'Choose an attack.');
 $('huntEffects').textContent=[s.coating?YuzuEnchantments.describe(s.coating).name+' · '+s.coating.remaining+' turns':'',s.honey?YuzuItems.honey[s.honey.grade].name+' · '+s.honey.remaining+' turns':'',s.bleed?'Bleeding · '+s.bleed+' turns':'',s.trap?'Trapped · '+s.trap+' turns':''].filter(Boolean).join(' · ');
 YuzuStamina.mount('huntPlayerBar');
 if(typeof YuzuCombatFeedback!=='undefined')YuzuCombatFeedback.mount('huntPlayerBar',s.coating,s.honey,E.warning(s,b));
 const offer=b.level>=80&&b.level<90&&j.playerHP>0;
 bribeButton.hidden=!offer;bribeCancel.hidden=!offer||!bribeConfirm;
 bribeButton.disabled=(j.sacredCrystals||0)<E.BRIBE;
 bribeButton.textContent=(bribeConfirm?'Confirm payment ':'Pay for passage · ')+E.BRIBE.toLocaleString('en-US')+' crystals · No loot';
 const key=JSON.stringify([s,j.playerHP,j.weapons,j.ranged,j.fruits,j.honey]);if(!force&&key===lastKey)return;lastKey=key;
 const weapons=$('huntWeapons'),foods=$('huntFoods');
 const weaponScroll=weapons.scrollTop,foodScroll=foods.scrollTop;
 weapons.replaceChildren();foods.replaceChildren();
 for(const {weapon:w,index:i,count} of YuzuWeaponMerge.entries(j.weapons)){const g=YuzuItems.grades[w.grade];if(!g||!w.uses)continue;
 button(weapons,'⚔ '+g.weapon+YuzuWeaponMerge.suffix(count)+' · '+YuzuEnchantments.weaponDamage(w)+' base DMG · '+w.uses+'/'+g.uses+' uses'+(YuzuEnchantments.fromWeapon(w)?' · '+YuzuEnchantments.describe(YuzuEnchantments.fromWeapon(w)).label:''),()=>execute(()=>E.attack(i),'attack'),!j.playerHP||E.blocked(s,b,false),g.color).dataset.category='0';}
 for(const shot of YuzuRanged.options(j))button(weapons,YuzuRanged.label(shot),()=>execute(()=>E.attack(shot.token),'attack'),!j.playerHP||E.blocked(s,b,true),shot.color).dataset.category=shot.type==='arrows'?'1':'2';
 const empty=document.createElement('p');empty.className='wolf-tab-empty';empty.textContent='No usable items in this category.';weapons.append(empty);selectInventory(inventoryCategory);
 for(const [grade,g] of Object.entries(YuzuItems.grades)){
 if(j.fruits?.[grade]>0)button(foods,'🍋 '+g.fruit+' · +'+g.healing+' HP · '+YuzuStamina.describeFruit(grade)+' · ×'+j.fruits[grade],()=>execute(()=>E.heal(grade)),!!s.bleed||!!s.trap,g.color);
 const h=YuzuItems.honey[grade];if(j.honey?.[grade]>0)button(foods,'🍯 '+h.name+' · ×'+j.honey[grade],()=>execute(()=>E.honey(grade)),!j.playerHP||!!s.honey,h.color);}
 if(!foods.children.length)foods.textContent='No fruit or honey available.';
 weapons.scrollTop=weaponScroll;foods.scrollTop=foodScroll;
 $('huntWait').hidden=!j.playerHP||!E.canWait(s,b);
}
function render(force=false){
 try{if(!$('wolfStory').hidden||!$('wolfUnavailable').hidden)return;if(mode==='battle')YuzuWeaponMerge.sync();const state=E.status();if(!state.allowed)return;
 if(mode==='battle')battle(state,force);else hub(state);
 }catch(e){console.error(e);$('huntStatus').textContent='Unable to load hunt. Return to the garden and try again.';}
}
$('huntStart').addEventListener('click',()=>execute(()=>E.start()));
$('huntEnter').addEventListener('click',()=>{mode='battle';message='';bribeConfirm=false;selectInventory(false);$('huntWeapons').scrollTop=0;$('huntFoods').scrollTop=0;$('wolfDenHub').hidden=true;$('huntBattle').hidden=false;render(true);});
$('huntRetreat').addEventListener('click',()=>{mode='hub';bribeConfirm=false;$('huntBattle').hidden=true;$('wolfDenHub').hidden=false;message='';render(true);});
$('huntWait').addEventListener('click',()=>execute(()=>E.waitTurn()));
window.addEventListener('wolfDenHubShown',()=>{mode='hub';message='';render(true);});
window.addEventListener('storage',e=>{if(e.key==='yuzuyuGardenJournal')render(true);});
setInterval(()=>{if(!document.hidden)render();},1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render(true);});
})();
