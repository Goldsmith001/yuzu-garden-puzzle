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

const wolfWeaponAnchor=$('huntWeapons');
const wolfOldTabs=$('huntWeaponsTab').parentElement;
const wolfStrip=YuzuCombatStrip.mount(wolfOldTabs,[wolfOldTabs,wolfWeaponAnchor,$('huntFoods')],{hideHeadings:false});
wolfStrip.root.parentElement.style.gridTemplateRows='auto minmax(0,1fr)';
wolfStrip.root.parentElement.style.overflowY='auto';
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
// The finale uses an in-game modal, never native confirm(), to retain fullscreen.
const robinButton=document.createElement('button');
robinButton.id='huntRobin';robinButton.type='button';robinButton.className='hunt-action';robinButton.hidden=true;
$('huntEnter').insertAdjacentElement('afterend',robinButton);
const robinDialog=document.createElement('dialog');
robinDialog.id='robinStoryDialog';robinDialog.setAttribute('aria-labelledby','robinStoryTitle');
robinDialog.innerHTML=`
 <div class="robin-art"><img id="robinStoryImage" alt=""></div>
 <section class="robin-panel">
  <h2 id="robinStoryTitle"></h2><p id="robinStoryProgress"></p>
  <strong id="robinStorySpeaker"></strong><p id="robinStoryText"></p>
  <p id="robinStoryBalance"></p><p id="robinStoryError" role="status"></p>
  <nav class="wolf-controls" id="robinStoryActions">
   <button id="robinStorySkip" class="wolf-secondary" type="button">Skip Story</button>
   <button id="robinStoryNext" type="button">Next</button>
   <button id="robinStoryPeace" type="button" hidden>Pay 5,000 Sacred Crystals</button>
   <button id="robinStoryFight" type="button" hidden>Draw your weapon</button>
  </nav>
 </section>`;
document.body.append(robinDialog);
let robinPages=[],robinPage=0,robinKind='',robinChoices=false,robinBusy=false;
const robinSub=text=>String(text).replace(/\{playerName\}/g,()=>YuzuWolfDen.playerName());
function robinRender(){
 const page=robinPages[robinPage];if(!page)return;
 $('robinStoryTitle').textContent=page.title;
 $('robinStoryProgress').textContent='Scene '+(robinPage+1)+' / '+robinPages.length;
 $('robinStorySpeaker').textContent=robinSub(page.speaker);
 $('robinStoryText').textContent=robinSub(page.text);
 $('robinStoryImage').src=page.image;$('robinStoryImage').alt=page.title;
 $('robinStoryBalance').textContent='';$('robinStoryError').textContent='';
 $('robinStorySkip').hidden=false;$('robinStoryNext').hidden=false;
 $('robinStoryPeace').hidden=true;$('robinStoryFight').hidden=true;
 $('robinStoryNext').textContent=robinPage===robinPages.length-1?(robinKind==='intro'?'Continue':'Finish'):'Next';
 robinDialog.querySelector('.robin-panel').scrollTop=0;
}
function robinShow(kind){
 const {s}=E.status();
 if(kind==='intro'&&s.robinHood?.phase!=='decision'||kind==='ending'&&!['ending','complete'].includes(s.robinHood?.phase))return;
 robinKind=kind;robinPage=0;robinChoices=false;
 robinPages=kind==='intro'?YuzuRobinHoodStory.intro(s.goldenWolfPaid):YuzuRobinHoodStory.ending({peaceful:s.robinHood.outcome==='peaceful',paidGoldenWolf:s.goldenWolfPaid});
 robinRender();if(!robinDialog.open)robinDialog.showModal();
}
function robinDecision(){
 const {j,s}=E.status();
 if(s.robinHood?.phase!=='decision'){robinDialog.close();render(true);return;}
 robinChoices=true;robinPage=robinPages.length-1;robinRender();
 $('robinStorySkip').hidden=true;$('robinStoryNext').hidden=true;
 const peace=YuzuRobinHoodStory.choices(s.goldenWolfPaid).find(x=>x.id==='peace');
 $('robinStoryPeace').hidden=!peace;$('robinStoryPeace').disabled=!peace||(j.sacredCrystals||0)<peace.cost;
 $('robinStoryFight').hidden=false;
 $('robinStoryBalance').textContent=peace?'Sacred Crystals: '+(j.sacredCrystals||0).toLocaleString('en-US'):'';
}
function robinFinish(){
 if(robinBusy)return;robinBusy=true;
 try{
  if(robinKind==='intro'){robinDecision();return;}
  if(E.status().s.robinHood?.phase==='ending'){
   const result=E.finishRobin();if(!result.ok){$('robinStoryError').textContent=result.message;return;}
  }
  robinDialog.close();render(true);
 }catch(e){console.error(e);$('robinStoryError').textContent='Could not save your progress. Try again.';}
 finally{robinBusy=false;}
}
function robinChoose(choice){
 if(robinBusy||!robinChoices)return;robinBusy=true;
 try{
  const result=E.chooseRobin(choice);
  if(!result.ok){$('robinStoryError').textContent=result.message;return;}
  message=result.message;
  if(choice==='fight'){
   robinDialog.close();render(true);$('huntEnter').click();
  }else{render(true);robinShow('ending');}
 }catch(e){console.error(e);$('robinStoryError').textContent='Could not save your choice. Try again.';}
 finally{robinBusy=false;}
}
robinButton.addEventListener('click',()=>{
 try{
  let phase=E.status().s.robinHood?.phase;
  if(phase==='ready'){
   const result=E.beginRobin();if(!result.ok)return;
   phase='decision';
  }
  if(phase==='decision')robinShow('intro');
  else if(phase==='ending'||phase==='complete')robinShow('ending');
 }catch(e){console.error(e);$('huntStatus').textContent='Could not open the final story. Try again.';}
});
$('robinStoryNext').addEventListener('click',()=>{if(robinPage<robinPages.length-1){robinPage++;robinRender();}else robinFinish();});
$('robinStorySkip').addEventListener('click',robinFinish);
$('robinStoryPeace').addEventListener('click',()=>robinChoose('peace'));
$('robinStoryFight').addEventListener('click',()=>robinChoose('fight'));
robinDialog.addEventListener('cancel',e=>{e.preventDefault();robinDialog.close();render(true);});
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
 $('huntEnter').textContent=s.robinHood?.phase==='battle'?'Fight Robin Hood':'Enter Battle';
 robinButton.hidden=s.defeated<E.LIMIT||s.robinHood?.phase==='battle';
 robinButton.textContent=s.robinHood?.phase==='complete'?'Replay Finale':s.robinHood?.phase==='ending'?'Continue Ending':'Meet Robin Hood';
 $('huntPickCard').hidden=!s.pending;
 if(s.pending){
 $('huntStatus').textContent='Choose a card for the next wolf’s HP. '+message;
 if(s.cards&&cardEncounter!==s.defeated)openCards(s);
 }else{
 if(cardDialog.open&&!cardReveal)cardDialog.close();
 if(s.defeated>=E.LIMIT){
  const phase=s.robinHood?.phase;
  $('huntStatus').textContent=phase==='complete'?'Granny is home. The Wolf’s Den is complete.'+(s.robinHood.outcome==='combat'?' · The Wolf King':''):phase==='ending'?'Granny is safe. Continue the ending.':phase==='battle'?'Robin Hood — '+s.hp+' / '+s.maxHP+' HP.': 'All 100 wolves cleared! Robin Hood awaits.';
 }
 else if(s.found)$('huntStatus').textContent=b.name+' — '+s.hp+' / '+s.maxHP+' HP. Ready to enter battle.';
 else if(s.nextAt){const sec=Math.max(0,Math.ceil((s.nextAt-Date.now())/1000));$('huntStatus').textContent='Next search check in '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+' · '+Math.round(b.rate*100)+'% encounter chance';}
 else $('huntStatus').textContent=b.name+' · Encounter '+b.level+' · '+s.maxHP+' HP · '+Math.round(b.rate*100)+'% each 5 minutes.';
 if(message)$('huntStatus').textContent+=' '+message;
 }
}
function battle({j,s,b},force){
 if(!s.found){mode='hub';bribeConfirm=false;$('huntBattle').hidden=true;$('wolfDenHub').hidden=false;hub({s,b});if(s.robinHood?.phase==='ending')robinShow('ending');return;}
 $('huntBattle').style.backgroundImage='url("assets/wolf-den/'+(b.level===101?b.image:'wolves/'+b.image)+'")';
 $('huntEnemyName').textContent=b.level===101?b.name+' — Encounter 101':b.name+' — '+b.level+' / 100';
 const targetHP=s.minionHP||s.hp,targetMax=s.minionHP?Math.ceil(s.maxHP*.15):s.maxHP;
 $('huntEnemyHP').textContent=s.minionHP?'Minion: '+targetHP+' / '+targetMax+' HP · Wolf: '+s.hp+' / '+s.maxHP+' HP':s.hp+' / '+s.maxHP+' HP';
 $('huntEnemyBar').max=targetMax;$('huntEnemyBar').value=targetHP;
 $('huntWarning').textContent=E.warning(s,b)||'Base counterattack: '+b.damage+' damage';
 $('huntPlayerHP').textContent=j.playerHP+' / 100 HP';$('huntPlayerBar').value=j.playerHP;
 $('huntMessage').textContent=message||(!j.playerHP?'You have fallen. Restore HP with fruit or retreat.':'Choose an attack.');
 $('huntEffects').textContent=[s.coating?YuzuEnchantments.describe(s.coating).name+' · '+s.coating.remaining+' turns':'',s.honey?YuzuItems.honey[s.honey.grade].name+' · '+s.honey.remaining+' turns':'',s.bleed?'Bleeding · '+s.bleed+' turns':'',s.trap?'Trapped · '+s.trap+' turns':''].filter(Boolean).join(' · ');
 YuzuStamina.mount('huntPlayerBar');
 if(typeof YuzuCombatFeedback!=='undefined')YuzuCombatFeedback.mount('huntPlayerBar',s.coating,s.honey,E.warning(s,b));
 const offer=E.canBribe(j,s,b);
 bribeButton.hidden=!offer;bribeCancel.hidden=!offer||!bribeConfirm;
 bribeButton.disabled=(j.sacredCrystals||0)<E.BRIBE;
 bribeButton.textContent=(bribeConfirm?'Confirm payment ':'Pay for passage · ')+E.BRIBE.toLocaleString('en-US')+' crystals · No loot';
 const key=JSON.stringify([s,j.playerHP,j.weapons,j.ranged,j.fruits,j.honey]);if(!force&&key===lastKey)return;lastKey=key;
 wolfStrip.set(YuzuCombatStrip.rows(j,YuzuRanged.options(j),{
  attack:t=>execute(()=>E.attack(t),'attack'),
  heal:g=>execute(()=>E.heal(g)),
  honey:g=>execute(()=>E.honey(g)),
  blocked:kind=>kind==='fruit'?(!!s.bleed||!!s.trap):
    (!j.playerHP||(kind==='sword'&&E.blocked(s,b,false))||
      (kind==='ranged'&&E.blocked(s,b,true))||(kind==='honey'&&!!s.honey))
 }));
 $('huntWait').hidden=!j.playerHP||!E.canWait(s,b);
}
function render(force=false){
 try{if(!$('wolfStory').hidden||!$('wolfUnavailable').hidden)return;const state=E.status();if(!state.allowed)return;
 if(mode==='battle')battle(state,force);else hub(state);
 }catch(e){console.error(e);$('huntStatus').textContent='Unable to load hunt. Return to the garden and try again.';}
}
$('huntStart').addEventListener('click',()=>execute(()=>E.start()));
$('huntEnter').addEventListener('click',()=>{mode='battle';message='';bribeConfirm=false;wolfStrip.select(0);$('wolfDenHub').hidden=true;$('huntBattle').hidden=false;render(true);});
$('huntRetreat').addEventListener('click',()=>{mode='hub';bribeConfirm=false;$('huntBattle').hidden=true;$('wolfDenHub').hidden=false;message='';render(true);});
$('huntWait').addEventListener('click',()=>execute(()=>E.waitTurn()));
window.addEventListener('wolfDenHubShown',()=>{mode='hub';message='';render(true);});
window.addEventListener('storage',e=>{if(e.key==='yuzuyuGardenJournal')render(true);});
setInterval(()=>{if(!document.hidden)render();},1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render(true);});
})();
