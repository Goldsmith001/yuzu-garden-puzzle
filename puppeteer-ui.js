(() => {
 'use strict';
 const KEY='yuzuyuGardenJournal',art='assets/story/midnight-puppet/';
 const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch{return {};}};
 // Shop decoration only. No controls, actions, dialogue or wager changes.
 const merchant=document.querySelector('.merchant-scene');
 if(merchant){
  const style=document.createElement('style');style.textContent='.merchant-scene.pinocchio-assistant::before{background-image:url("'+art+'shop.webp")}';
  document.head.append(style);
  const update=()=>merchant.classList.toggle('pinocchio-assistant',read().dojoTraining?.puppeteer?.phase==='complete');
  window.addEventListener('storage',e=>{if(e.key===KEY)update();});window.addEventListener('focus',update);
  update();return;
 }
 const controls=document.querySelector('.dojo-controls');
 if(!controls||typeof YuzuDojo==='undefined'||!YuzuDojo.puppetStatus||document.getElementById('puppetQuest'))return;
 const E=YuzuDojo,$=id=>document.getElementById(id);
 const section=document.createElement('section');section.id='puppetQuest';section.className='guardian-panel';section.hidden=true;
 section.innerHTML='<h2>Koharu and the Midnight Puppet</h2><p id="puppetQuestState"></p><button id="puppetVisit" type="button" class="dojo-button">Investigate</button> <button id="puppetClaim" type="button" class="dojo-button" hidden>Claim remaining rewards</button>';
 const anchor=$('guardianSealPanel');if(anchor)anchor.before(section);else controls.append(section);
 const dialog=document.createElement('dialog');dialog.id='puppetDialog';dialog.setAttribute('aria-labelledby','puppetTitle');
 dialog.innerHTML=`
 <header class="puppet-header"><h2 id="puppetTitle">The Midnight Puppet</h2><span id="puppetCounter"></span></header>
 <div class="puppet-layout">
  <div class="puppet-art"><img id="puppetArt" alt=""></div>
  <div class="puppet-content">
   <section id="puppetStoryPanel">
    <strong id="puppetSpeaker"></strong><p id="puppetLine"></p>
    <div class="puppet-actions">
     <button id="puppetSkip" type="button" class="dojo-button">Skip Story</button>
     <button id="puppetNext" type="button" class="dojo-button">Continue</button>
    </div>
   </section>
   <section id="puppetBattlePanel" hidden>
    <h3>The Mad Puppeteer</h3>
    <label class="puppet-hp"><span id="puppetBossHP"></span><progress id="puppetBossBar" max="1000"></progress></label>
    <p id="puppetDolls"></p>
    <label class="puppet-hp player"><span id="puppetPlayerHP"></span><progress id="puppetPlayerBar" max="100"></progress></label>
    <p id="puppetStamina"></p>
    <p id="puppetEffects"></p>
    <p id="puppetMessage" role="status" aria-live="polite"></p>
    <div id="puppetItems"></div>
    <div class="puppet-actions"><button type="button" class="dojo-button" id="puppetRetreat">Retreat</button><button type="button" class="dojo-button" id="puppetWait" hidden>Break Free</button></div>
   </section>
  </div>
 </div>`;
 document.body.append(dialog);
 const style=document.createElement('style');
 style.textContent=`
 #puppetDialog{box-sizing:border-box;width:min(1100px,96vw);max-width:96vw;max-height:94dvh;padding:10px;background:#211e28;color:#fff4d8;border:1px solid #c9ab77;border-radius:12px;overflow:auto;overscroll-behavior:contain}
 #puppetDialog::backdrop{background:#09070bdc}
 #puppetDialog [hidden]{display:none}
 #puppetDialog .puppet-header{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
 #puppetDialog h2{color:#f5dba5;font-size:clamp(16px,2.4vw,25px);margin:0}
 #puppetDialog .puppet-layout{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:center;gap:12px}
 #puppetDialog .puppet-art img{width:100%;max-height:68dvh;object-fit:contain;display:block;background:#12101a;border-radius:8px}
 #puppetDialog .puppet-content{min-width:0;max-height:78dvh;overflow-y:auto;padding:5px}
 #puppetDialog #puppetSpeaker{color:#f2d293;font-size:1.13em}
 #puppetDialog #puppetLine{white-space:pre-line;line-height:1.45;margin:8px 0 16px}
 #puppetDialog .puppet-actions{display:flex;gap:8px;justify-content:space-between;margin-top:8px}
 #puppetDialog .dojo-button{min-height:36px;font:inherit;border:1px solid #a68a60;border-radius:7px;background:#5c4532;color:#fff6df;padding:6px 12px;cursor:pointer}
 #puppetDialog .dojo-button:disabled{opacity:.45}
 #puppetDialog h3{margin:0 0 4px;color:#f5dba5}
 #puppetDialog .puppet-hp{display:grid;gap:2px;font-weight:bold;text-align:center}
 #puppetDialog progress{width:100%;height:15px;accent-color:#c3484c}
 #puppetDialog .player progress{accent-color:#83b653}
 #puppetDialog #puppetDolls,#puppetDialog #puppetEffects,#puppetDialog #puppetStamina{font-size:.9em;margin:4px 0;color:#e3c88e}
 #puppetDialog #puppetMessage{margin:6px 0;white-space:pre-line;font-size:.95em;min-height:1.3em}
 #puppetDialog .puppet-fallback{display:flex;flex-wrap:wrap;gap:4px}
 @media (orientation:portrait){#puppetDialog .puppet-layout{grid-template-columns:1fr}#puppetDialog .puppet-art img{max-height:38dvh}#puppetDialog .puppet-content{max-height:none}}
 @media (orientation:landscape) and (max-height:600px){#puppetDialog{padding:6px;font-size:clamp(12px,3dvh,15px)}#puppetDialog .puppet-header{margin-bottom:3px}#puppetDialog .puppet-content{max-height:80dvh;padding:3px}#puppetDialog .puppet-art img{max-height:78dvh}#puppetDialog .puppet-layout{gap:7px}#puppetDialog .dojo-button{padding:5px 8px;min-height:32px}#puppetDialog .puppet-actions{margin-top:4px}}
 `;document.head.append(style);
 let mode='',pages=[],frame=0,busy=false,replay=false,opened=false,strip=null,lastMessage='',notice='';
 const player=()=>{try{return (sessionStorage.getItem('yuzuyuPlayerName')||JSON.parse(localStorage.getItem('yuzuyuMainMenuProfile')||'{}').name||'Traveler').trim()||'Traveler';}catch{return 'Traveler';}};
 const interp=t=>String(t||'').replaceAll('{playerName}',()=>player());
 function setArt(path,title){const img=$('puppetArt');if(img.getAttribute('src')!==path)img.src=path;img.alt=title;}
 function story(kind,readonly=false){
  mode=kind;replay=readonly;frame=0;pages=E.puppetStoryPages(kind==='all'?'all':kind);
  $('puppetStoryPanel').hidden=false;$('puppetBattlePanel').hidden=true;
  drawStory();if(!dialog.open)dialog.showModal();
 }
 function drawStory(){
  const p=pages[frame];if(!p)return;
  $('puppetTitle').textContent=p.title;$('puppetCounter').textContent=(frame+1)+' / '+pages.length;
  setArt(p.image,p.title);$('puppetSpeaker').textContent=interp(p.speaker);$('puppetLine').textContent=interp(p.text);
  if(mode==='victory'&&!replay&&frame===0){
   const status=E.puppetStatus();
   $('puppetLine').textContent+='\n\nVictory rewards: 1,000 Sacred Crystals, Yuzu Divine Blade, Divine Yuzu, Sacred Nectar and +'+(status.p.treeReward?.amount||0)+' Sacred Tree HP.'+(status.pendingCount?' '+status.pendingCount+' item reward(s) await inventory space.':'');
  }
  $('puppetNext').textContent=frame===pages.length-1?(mode==='intro'&&!replay?'Enter Battle':'Finish'):'Continue';
  $('puppetSkip').textContent=replay?'Close':mode==='intro'?'Skip to Battle':'Skip';
  dialog.querySelector('.puppet-content').scrollTop=0;
 }
 function finishStory(){
  if(replay){dialog.close();return;}
  if(mode==='intro'){
   const r=E.puppetEnter();if(!r.ok){$('puppetLine').textContent=r.message;return;}
   lastMessage='The Mad Puppeteer is ready. Destroy the dolls first.';battle();
  }else if(mode==='victory'){
   const r=E.puppetComplete();if(!r.ok){$('puppetLine').textContent=r.message;return;}
   dialog.close();refresh();
  }
 }
 $('puppetNext').addEventListener('click',()=>{try{if(frame+1>=pages.length)finishStory();else{frame++;drawStory();}}catch(e){console.error(e);$('puppetLine').textContent='Could not save your progress. Try again.';}});
 $('puppetSkip').addEventListener('click',()=>{try{finishStory();}catch(e){console.error(e);$('puppetLine').textContent='Could not save your progress. Try again.';}});
 function action(kind,token){
  if(busy)return;busy=true;
  try{
   const run=()=>E.puppetAction(kind,token);
   const r=typeof YuzuCombatFeedback!=='undefined'?YuzuCombatFeedback.perform(run,kind==='attack'?'attack':'auto'):run();
   lastMessage=r.message+(r.enemy?'\n'+r.enemy:'');
   if(r.victory){story('victory');return;}
   drawBattle();
  }catch(e){console.error(e);lastMessage='Could not save your action. Try again.';$('puppetMessage').textContent=lastMessage;}
  finally{busy=false;}
 }
 function drawStamina(){if(mode!=='battle'||!dialog.open)return;const s=YuzuStamina.current();$('puppetStamina').textContent='Stamina: '+s.percent.toFixed(1)+'% · +'+Math.round(s.percent)+'% sword DMG';}
 function drawBattle(){
  const {p,playerHP,journal:j}=E.puppetStatus();
  if(p.phase!=='battle'){if(p.phase==='victory')story('victory');else dialog.close();return;}
  $('puppetTitle').textContent='The Mad Puppeteer';$('puppetCounter').textContent='Turn '+(p.turns+1);setArt(art+'puppeteer.webp','The Mad Puppeteer and his dolls');
  $('puppetBossHP').textContent=p.hp+' / 1,000 HP';$('puppetBossBar').value=p.hp;
  $('puppetPlayerHP').textContent='Player · '+playerHP+' / 100 HP';$('puppetPlayerBar').value=playerHP;
  $('puppetDolls').textContent=p.dolls.length?'Wooden Dolls: '+p.dolls.map(h=>h+'/50 HP').join(' · ')+' · Guarding the master':'No active dolls';
  $('puppetEffects').textContent=[p.strings?'Invisible Strings — swords blocked':null,p.effect?YuzuEnchantments.describe(p.effect).label+' · '+p.effect.remaining+' turns':null,p.honey?YuzuItems.honey[p.honey.grade].name+' · '+p.honey.remaining+' turns':null].filter(Boolean).join(' · ');
  $('puppetMessage').textContent=lastMessage||(!playerHP?'You have fallen. Restore HP with fruit or retreat.':'');
  $('puppetWait').hidden=!p.strings||!playerHP;
  drawStamina();
  const blocked=kind=>kind==='fruit'?(playerHP===100&&YuzuStamina.current().full):!playerHP||(kind==='sword'&&p.strings)||(kind==='honey'&&!!p.honey);
  if(typeof YuzuCombatStrip!=='undefined'){
   if(!strip){const anchor=document.createElement('div');$('puppetItems').append(anchor);strip=YuzuCombatStrip.mount(anchor,[anchor],{hideHeadings:false});}
   strip.set(YuzuCombatStrip.rows(j,YuzuRanged.options(j),{attack:t=>action('attack',t),heal:g=>action('heal',g),honey:g=>action('honey',g),blocked}));
   // Use any installed item art even if this new combat strip has no image hook.
   if(typeof YuzuItemArt!=='undefined')strip.root.querySelectorAll('.ys-card').forEach(card=>{const title=card.querySelector('.ys-name')?.textContent,slot=card.querySelector('.ys-icon');if(title&&slot&&!slot.querySelector('img'))YuzuItemArt.paint(slot,title,32);});
  }else{
   const box=$('puppetItems');box.replaceChildren();box.className='puppet-fallback';
   const add=(name,kind,t,disabled)=>{const b=document.createElement('button');b.type='button';b.className='dojo-button';b.textContent=name;b.disabled=disabled;b.onclick=()=>action(kind,t);box.append(b);};
   (j.weapons||[]).forEach((w,i)=>{const g=YuzuItems.grades[w.grade];if(g&&w.uses>0)add(g.weapon+' · '+w.uses+' uses','attack',i,blocked('sword'));});
   YuzuRanged.options(j).forEach(r=>add(r.name+' ×'+r.count,'attack',r.token,blocked('ranged')));
   for(const [g,item] of Object.entries(YuzuItems.grades)){
    if(j.fruits?.[g]>0)add(item.fruit+' ×'+j.fruits[g],'heal',g,blocked('fruit'));
    if(j.honey?.[g]>0)add(YuzuItems.honey[g].name+' ×'+j.honey[g],'honey',g,blocked('honey'));
   }
  }
 }
 function battle(){
  mode='battle';replay=false;$('puppetStoryPanel').hidden=true;$('puppetBattlePanel').hidden=false;
  if(!dialog.open)dialog.showModal();drawBattle();
 }
 $('puppetWait').addEventListener('click',()=>action('wait'));
 $('puppetRetreat').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{mode='';refresh();});
 function visit(){
  if(dialog.open||document.querySelector('dialog[open]'))return;
  try{
   const r=E.puppetBegin();notice='';if(!r.ok){$('puppetQuestState').textContent=r.message;return;}
   const {p}=E.puppetStatus();opened=true;
   if(p.phase==='intro')story('intro');
   else if(p.phase==='battle')battle();
   else if(p.phase==='victory')story('victory');
   else if(p.phase==='complete')story('all',true);
  }catch(e){console.error(e);$('puppetQuestState').textContent='The quest could not be opened.';}
 }
 $('puppetVisit').addEventListener('click',visit);
 $('puppetClaim').addEventListener('click',()=>{try{const r=E.puppetClaim();notice=r.message;refresh();}catch(e){console.error(e);}});
 function refresh(){
  try{
   const s=E.puppetStatus(),p=s.p;
   section.hidden=s.guardianActive||(!s.eligible&&p.phase==='locked');
   if(section.hidden)return;
   $('puppetClaim').hidden=!s.pendingCount;
   $('puppetVisit').textContent=({locked:'Investigate',intro:'Continue Investigation',battle:'Return to Workshop',victory:'Continue Story',complete:'Replay Story'})[p.phase];
   $('puppetQuestState').textContent=notice||({locked:'Koharu heard strange noises last night.',intro:'The midnight mystery awaits.',battle:'The Puppeteer · '+p.hp+' / 1,000 HP',victory:'The Puppeteer has fallen.',complete:'Complete · Pinocchio has joined Akuma.'})[p.phase];
   if(p.treeReward&&!p.treeReward.applied)E.puppetSettle();
   if(!opened&&!dialog.open&&!document.querySelector('dialog[open]')&&(p.phase==='locked'||p.phase==='intro'||p.phase==='victory'))visit();
   if(dialog.open&&mode==='battle')drawStamina();
  }catch(e){console.error('Puppeteer quest:',e);}
 }
 window.addEventListener('storage',e=>{if(e.key===KEY)refresh();});window.addEventListener('focus',refresh);
 setInterval(()=>{if(!document.hidden)refresh();},750);refresh();
})();
