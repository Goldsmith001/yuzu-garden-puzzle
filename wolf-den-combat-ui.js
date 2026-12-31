(()=>{
'use strict';
const $=id=>document.getElementById(id), E=YuzuWolfCombat;
let mode='hub',message='',lastKey='';
function button(parent,label,fn,disabled=false,color=''){
 const el=document.createElement('button');el.type='button';el.textContent=label;el.disabled=disabled;
 if(color)el.style.color=color;
 el.addEventListener('click',fn);parent.append(el);return el;
}
function execute(fn,kind='auto'){
 try{const r=typeof YuzuCombatFeedback!=='undefined'?YuzuCombatFeedback.perform(fn,kind):fn();
 message=r.message+(r.enemy?' '+r.enemy:'');
 }catch(e){console.error(e);message='Could not save your action. Try again.';}
 render(true);
}
function hub({s,b}){
 $('huntCount').textContent='Wolves defeated — '+s.defeated+' / 100';
 $('huntProgress').value=s.defeated;
 const receipt=$('huntReward');receipt.hidden=!s.lastReward;
 if(s.lastReward){const r=s.lastReward;receipt.textContent='Victory reward · 💎 +'+r.crystals.toLocaleString('en-US')+' crystals'+(r.items.length?' · '+r.items.map(E.itemLabel).join(', '):'')+(r.skipped?' · '+r.skipped+' items could not fit.':'');}
 else receipt.textContent='';
 $('huntStart').hidden=s.found||s.pending||!!s.nextAt||s.defeated>=E.LIMIT;
 $('huntEnter').hidden=!s.found;
 const box=$('huntCards');box.hidden=!s.pending;
 if(s.pending){
 $('huntStatus').textContent='Choose a card for the next wolf’s HP. '+message;
 if(!box.children.length)s.cards.forEach((v,i)=>button(box,'🐾 Card '+(i+1),()=>execute(()=>E.choose(i))));
 }else{
 box.replaceChildren();
 if(s.defeated>=E.LIMIT)$('huntStatus').textContent='60 wolves defeated. The trail continues in the next update.';
 else if(s.found)$('huntStatus').textContent=b.name+' — '+s.hp+' / '+s.maxHP+' HP. Ready to enter battle.';
 else if(s.nextAt){const sec=Math.max(0,Math.ceil((s.nextAt-Date.now())/1000));$('huntStatus').textContent='Next search check in '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+' · '+Math.round(b.rate*100)+'% encounter chance';}
 else $('huntStatus').textContent=b.name+' · Encounter '+b.level+' · '+s.maxHP+' HP · '+Math.round(b.rate*100)+'% each 5 minutes.';
 if(message)$('huntStatus').textContent+=' '+message;
 }
}
function battle({j,s,b},force){
 if(!s.found){mode='hub';$('huntBattle').hidden=true;$('wolfDenHub').hidden=false;hub({s,b});return;}
 $('huntBattle').style.backgroundImage='url("assets/wolf-den/wolves/'+b.image+'")';
 $('huntEnemyName').textContent=b.name+' — '+b.level+' / 100';
 const targetHP=s.minionHP||s.hp,targetMax=s.minionHP?Math.ceil(s.maxHP*.15):s.maxHP;
 $('huntEnemyHP').textContent=s.minionHP?'Minion: '+targetHP+' / '+targetMax+' HP · Wolf: '+s.hp+' / '+s.maxHP+' HP':s.hp+' / '+s.maxHP+' HP';
 $('huntEnemyBar').max=targetMax;$('huntEnemyBar').value=targetHP;
 $('huntWarning').textContent=E.warning(s,b)||'Base counterattack: '+b.damage+' damage';
 $('huntPlayerHP').textContent=j.playerHP+' / 100 HP';$('huntPlayerBar').value=j.playerHP;
 $('huntMessage').textContent=message||(!j.playerHP?'You have fallen. Restore HP with fruit or retreat.':'Choose an attack.');
 $('huntEffects').textContent=[s.coating?YuzuEnchantments.describe(s.coating).name+' · '+s.coating.remaining+' turns':'',s.honey?YuzuItems.honey[s.honey.grade].name+' · '+s.honey.remaining+' turns':'',s.bleed?'Bleeding · '+s.bleed+' turns':''].filter(Boolean).join(' · ');
 YuzuStamina.mount('huntPlayerBar');
 if(typeof YuzuCombatFeedback!=='undefined')YuzuCombatFeedback.mount('huntPlayerBar',s.coating,s.honey,E.warning(s,b));
 const key=JSON.stringify([s,j.playerHP,j.weapons,j.ranged,j.fruits,j.honey]);if(!force&&key===lastKey)return;lastKey=key;
 const weapons=$('huntWeapons'),foods=$('huntFoods');weapons.replaceChildren();foods.replaceChildren();
 for(const [i,w] of (j.weapons||[]).entries()){const g=YuzuItems.grades[w.grade];if(!g||!w.uses)continue;
 button(weapons,'⚔ '+g.weapon+' · '+YuzuEnchantments.weaponDamage(w)+' base DMG · '+w.uses+' uses',()=>execute(()=>E.attack(i),'attack'),!j.playerHP||E.blocked(s,b,false),g.color);}
 for(const shot of YuzuRanged.options(j))button(weapons,YuzuRanged.label(shot),()=>execute(()=>E.attack(shot.token),'attack'),!j.playerHP||E.blocked(s,b,true),shot.color);
 if(!weapons.children.length)weapons.textContent='No weapons or ammunition available.';
 for(const [grade,g] of Object.entries(YuzuItems.grades)){
 if(j.fruits?.[grade]>0)button(foods,'🍋 '+g.fruit+' · +'+g.healing+' HP · '+YuzuStamina.describeFruit(grade)+' · ×'+j.fruits[grade],()=>execute(()=>E.heal(grade)),!!s.bleed,g.color);
 const h=YuzuItems.honey[grade];if(j.honey?.[grade]>0)button(foods,'🍯 '+h.name+' · ×'+j.honey[grade],()=>execute(()=>E.honey(grade)),!j.playerHP||!!s.honey,h.color);}
 $('huntWait').hidden=!j.playerHP||!E.canWait(s,b);
}
function render(force=false){
 try{if(!$('wolfStory').hidden||!$('wolfUnavailable').hidden)return;const state=E.status();if(!state.allowed)return;
 if(mode==='battle')battle(state,force);else hub(state);
 }catch(e){console.error(e);$('huntStatus').textContent='Unable to load hunt. Return to the garden and try again.';}
}
$('huntStart').addEventListener('click',()=>execute(()=>E.start()));
$('huntEnter').addEventListener('click',()=>{mode='battle';message='';$('wolfDenHub').hidden=true;$('huntBattle').hidden=false;render(true);});
$('huntRetreat').addEventListener('click',()=>{mode='hub';$('huntBattle').hidden=true;$('wolfDenHub').hidden=false;message='';render(true);});
$('huntWait').addEventListener('click',()=>execute(()=>E.waitTurn()));
window.addEventListener('wolfDenHubShown',()=>{mode='hub';message='';render(true);});
window.addEventListener('storage',e=>{if(e.key==='yuzuyuGardenJournal')render(true);});
setInterval(()=>{if(!document.hidden)render();},1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render(true);});
})();
