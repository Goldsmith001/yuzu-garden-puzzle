(() => {
 'use strict';
 const E=YuzuWolfCombat, hub=document.getElementById('wolfDenHub');
 const anchor=hub?.querySelector('.wolf-controls');
 if(!anchor||document.getElementById('wolfFarmerDialog'))return;
 const section=document.createElement('section');
 section.id='wolfFarmerQuest';section.hidden=true;
 section.innerHTML='<button type="button" class="hunt-action" id="wolfFarmerVisit">Visit the Farmer</button><span id="wolfFarmerCount"></span>';
 anchor.before(section);
 const dialog=document.createElement('dialog');
 dialog.id='wolfFarmerDialog';dialog.setAttribute('aria-labelledby','wolfFarmerTitle');
 dialog.innerHTML=`
 <div class="farmer-art"><img id="wolfFarmerArt" src="assets/wolf-den/farmer.webp" alt="The farmer at the entrance to the Wolf’s Den"></div>
 <div class="farmer-panel">
 <h2 id="wolfFarmerTitle">Food for Winter</h2>
 <strong id="wolfFarmerSpeaker"></strong>
 <p id="wolfFarmerText"></p>
 <div class="farmer-inventory"><img src="assets/wolf-den/wolf-meat.webp" alt=""><p id="wolfFarmerInventory"></p></div>
 <div id="wolfFireTimer" hidden role="progressbar" aria-label="Fire rescue progress" aria-valuemin="0" aria-valuemax="100">
 <div id="wolfFireFill"></div><span id="wolfFireTime"></span></div>
 <p id="wolfFarmerMessage" role="status"></p>
 <nav class="wolf-controls">
 <button type="button" class="wolf-secondary" id="wolfFarmerLater">Return</button>
 <button type="button" id="wolfFarmerNext">Next</button>
 </nav></div>`;
 document.body.append(dialog);
 const style=document.createElement('style');style.textContent=`
 #wolfFarmerQuest:not([hidden]){display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px 10px}
 #wolfFarmerQuest .hunt-action{margin:3px 0}
 #wolfFarmerCount{font-size:.9em;color:#e5cfa4}
 #wolfFarmerDialog{box-sizing:border-box;width:min(900px,94vw);max-width:94vw;max-height:92dvh;padding:0;overflow:auto;background:#201e26;color:#fff0d3;border:1px solid #c0a472;border-radius:12px;font-family:Georgia,serif}
 #wolfFarmerDialog::backdrop{background:#080710bb}
 #wolfFarmerDialog .farmer-art img{width:100%;max-height:44dvh;object-fit:contain;display:block;background:#10131d}
 #wolfFarmerDialog .farmer-panel{padding:clamp(10px,2vw,20px)}
 #wolfFarmerDialog h2{margin:0 0 6px;color:#ffe0a2;font-size:clamp(18px,2.4vw,27px)}
 #wolfFarmerSpeaker{color:#e6c590}
 #wolfFarmerText{white-space:pre-line;line-height:1.45;margin:8px 0}
 #wolfFarmerDialog .farmer-inventory{display:flex;align-items:center;gap:7px}
 #wolfFarmerDialog .farmer-inventory img{width:42px;height:42px;object-fit:contain}
 #wolfFarmerInventory,#wolfFarmerMessage{margin:6px 0;color:#e5cfa4;font-size:.95em}
 #wolfFireTimer[hidden]{display:none}
 #wolfFireTimer{height:24px;position:relative;overflow:hidden;border:1px solid #b69a62;border-radius:8px;background:#282c22;margin:9px 0}
 #wolfFireFill{height:100%;width:0;background:linear-gradient(#a6ca70,#638e43);transition:width .25s ease}
 #wolfFireTime{position:absolute;inset:0;display:grid;place-items:center;color:#fff;text-shadow:0 1px 3px #000;font-weight:bold;font-variant-numeric:tabular-nums}
 #wolfFarmerDialog button:disabled{opacity:.45}
 @media (orientation:landscape) and (max-height:600px){
 #wolfFarmerDialog[open]{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;width:min(94vw,900px);max-height:90dvh;font-size:clamp(12px,2.9dvh,16px)}
 #wolfFarmerDialog .farmer-art img{max-height:85dvh}
 #wolfFarmerDialog .farmer-panel{padding:10px;overflow:auto;max-height:86dvh;box-sizing:border-box}
 #wolfFarmerDialog .wolf-controls button{min-height:32px;padding:6px 10px}
 }
 `;document.head.append(style);
 const $=id=>document.getElementById(id);
 const scenes=[
  ['Farmer',"Where is he?! That damn thief!\n\nHe stole our food, and his wolves ate our chickens! Winter is coming. At this rate, we won't survive!"],
  ['Player','I could offer you some soup…'],
  ['Farmer',"Soup, you say?! After a hard day's work, soup won't even give me the strength to get out of bed!\n\nMeat! Bring me wolf meat!\n\nI'm a simple man, traveler. It's either us or them."]
 ];
 const ambushScenes=[
  ['Farmer',"Take a look at this fur! How soft and pleasant to touch. They're rather cute beasts, aren't they?"],
  ['Farmer',"I brought you some bones. Maybe you could avoid some unnecessary fights. Spare the smaller ones and hunt the aggressive ones instead."],
  ['Farmer',"Wait... what's that growling? Now this one looks like a real challenge!"],
  ['Player','Watch out! Get behind me!'],
  ['Narrator','The wolf lunges forward.']
 ];
 let page=0, busy=false, deliveredThisMeeting=false, ambushMeeting=false, fireEnding=false;
 function isAmbush(j,f){
  const s=E.normalize(j.wolfDen);
  return f.accepted&&f.delivered===1&&f.meat>0&&s.defeated===20&&!s.found&&!s.nextAt;
 }
 function read(){
  const j=YuzuWolfDen.read();
  return {j,f:E.farmerStatus(j.wolfDen)};
 }
 function timeText(ms){
  const sec=Math.max(0,Math.ceil(ms/1000));
  return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
 }
 function fireArt(file,alt){
  const art=$('wolfFarmerArt');const url='assets/wolf-den/'+file+'.webp';
  if(art.getAttribute('src')!==url)art.setAttribute('src',url);
  art.alt=alt;
 }
 function fireTimer(f){
  const timer=$('wolfFireTimer');timer.hidden=!f.fireActive;
  if(!f.fireActive)return;
  const fire=f.fire,total=fire.stage==='travel'?E.FIRE_TRAVEL:E.FIRE_WATER;
  const remaining=Math.max(0,fire.endsAt-Date.now());
  const pct=Math.max(0,Math.min(100,100*(1-remaining/total)));
  $('wolfFireFill').style.width=pct+'%';
  $('wolfFireTime').textContent=timeText(remaining);
  timer.setAttribute('aria-valuenow',String(Math.round(pct)));
  const next=$('wolfFarmerNext'),ready=remaining===0;
  next.disabled=!ready;
  next.textContent=fire.stage==='travel'?(ready?'Gather Water · 20 min':'Reaching the village…'):(ready?'Collect Fish Pack':'Extinguishing the fire…');
  if(fire.stage==='travel'&&ready){
   fireArt('farmer-fire-buckets','The village chief gathers a team');
   $('wolfFarmerSpeaker').textContent='Village Chief';
   $('wolfFarmerText').textContent="I understand. I'll gather a team. "+YuzuWolfDen.playerName()+", help us pass buckets of water! We must put out the fire together.";
  }else if(fire.stage==='water'&&ready){
   fireArt('farmer-fire-fish','The extinguished fire and the villagers with their fish');
   $('wolfFarmerSpeaker').textContent='Farmer';
   $('wolfFarmerText').textContent="We did it! Look, we actually caught fish in our buckets!";
  }
 }
 function fireDialog(f,message){
  const next=$('wolfFarmerNext'),later=$('wolfFarmerLater');
  $('wolfFarmerTitle').textContent='Food for Winter — Flames in the Forest';
  later.hidden=f.fireAvailable;
  later.textContent='Return';
  next.hidden=false;next.disabled=false;
  if(f.fireAvailable){
   fireArt('farmer-fire-alert','The farmer points toward the forest fire');
   $('wolfFarmerSpeaker').textContent='Farmer';
   $('wolfFarmerText').textContent="Look! There's a fire! We must get people to put it out. The village chief is nearby. There's no time to waste! Run after me, "+YuzuWolfDen.playerName()+"!";
   next.textContent='Follow the Farmer · 15 min';
   $('wolfFarmerMessage').textContent=message||'Deliver Wolf Meat ×1 · +250 Sacred Crystals';
  }else if(f.fireActive){
   const travel=f.fire.stage==='travel';
   fireArt(travel?'farmer-fire-alert':'farmer-fire-buckets',travel?'The farmer rushes toward the village':'The village chief and villagers form a bucket brigade');
   $('wolfFarmerSpeaker').textContent=travel?'Narrator':'Village Chief';
   $('wolfFarmerText').textContent=travel?'You follow the farmer toward the village chief.':"I understand. I'll gather a team. "+YuzuWolfDen.playerName()+", help us pass buckets of water! We must put out the fire together.";
   // Chief's invitation is displayed throughout the second stage.
   $('wolfFarmerMessage').textContent=message||'You may return to the garden while this timer runs.';
   fireTimer(f);
  }else{
   fireArt('farmer-fire-fish','The farmer and village chief offer a bucket containing fish');
   $('wolfFarmerSpeaker').textContent='Village Chief';
   $('wolfFarmerText').textContent="We did it! We actually caught some fish in our buckets! Take them as our gift for your help, "+YuzuWolfDen.playerName()+".";
   const names=typeof YuzuPondFishing==='undefined'?[]:f.fire.fish.map(id=>YuzuPondFishing.fish[id]?.name||id);
   $('wolfFarmerMessage').textContent='Fish Pack ×5'+(names.length?' · '+names.join(', '):'');
   next.textContent='Return to the Den';
  }
 }
 function renderDialog(message=''){
  const {f}=read(),next=$('wolfFarmerNext');
  $('wolfFarmerMessage').textContent=message;
  $('wolfFarmerTitle').textContent=!f.accepted?'Food for Winter':f.complete?'Food for Winter — Complete':'Food for Winter — Delivery '+(deliveredThisMeeting?f.delivered:Math.min(10,f.delivered+1))+' / 10';
  $('wolfFarmerInventory').textContent='Wolf Meat: '+f.meat+' · Delivered: '+f.delivered+' / 10';
  $('wolfFarmerLater').textContent='Return';
  $('wolfFarmerLater').hidden=!f.accepted||(!deliveredThisMeeting&&f.meat>0);
  next.hidden=false;next.disabled=false;
  $('wolfFireTimer').hidden=true;
  if(f.fireAvailable||f.fireActive||fireEnding){fireDialog(f,message);return;}
  fireArt('farmer','The farmer at the entrance to the Wolf’s Den');
  if(!f.accepted){
   $('wolfFarmerSpeaker').textContent=scenes[page][0]==='Player'?YuzuWolfDen.playerName():scenes[page][0];
   $('wolfFarmerText').textContent=scenes[page][1];
   next.textContent=page===scenes.length-1?'Accept Quest':'Next';
  }else if(ambushMeeting&&!deliveredThisMeeting){
   const scene=ambushScenes[page];
   $('wolfFarmerSpeaker').textContent=scene[0]==='Player'?YuzuWolfDen.playerName():scene[0];
   $('wolfFarmerText').textContent=scene[1];
   next.textContent=page===ambushScenes.length-1?'Begin Battle':'Next';
   if(page===ambushScenes.length-1&&!message)$('wolfFarmerMessage').textContent='Deliver Wolf Meat ×1 · +250 Sacred Crystals';
  }else{
   $('wolfFarmerSpeaker').textContent='Farmer';
   $('wolfFarmerText').textContent=f.complete?
    "Thanks to you, our village can face the winter. You've done more for us than you know.":
    f.meat?"You've brought meat? Good! We can make it through the winter, one meal at a time.":
    "Keep looking. Every tenth wolf brings us a piece of meat. The village is counting on you.";
   next.textContent='Deliver Wolf Meat ×1';
   next.hidden=f.complete||deliveredThisMeeting||!f.meat;next.disabled=!f.meat;
  }
 }
 function open(){
  const {j,f}=read();
  if(!j.wolfDenIntroSeen||!f.unlocked||hub.hidden||dialog.open||document.querySelector('dialog[open]'))return;
  ambushMeeting=isAmbush(j,f);
  if((ambushMeeting||f.fireAvailable)&&E.normalize(j.wolfDen).pending)return;
  page=0;deliveredThisMeeting=false;fireEnding=false;renderDialog();dialog.showModal();
 }
 function act(action){
  if(busy)return;
  busy=true;
  try{
   const r=E.farmerAction(action);
   if(action==='deliver'&&r.ok)deliveredThisMeeting=true;
   if(action==='fire-claim'&&r.ok)fireEnding=true;
   if(r.ok&&r.ambush){
    dialog.close();
    refresh();
    $('huntEnter')?.click();
    return;
   }
   renderDialog(r.message);
   refresh();
  }catch(e){console.error(e);$('wolfFarmerMessage').textContent='Could not save your quest. Try again.';}
  finally{busy=false;}
 }
 $('wolfFarmerVisit').addEventListener('click',open);
 $('wolfFarmerNext').addEventListener('click',()=>{
  const {f}=read();
  if(fireEnding){fireEnding=false;dialog.close();refresh();return;}
  if(f.fireAvailable){act('deliver');return;}
  if(f.fireActive){
   if(Date.now()>=f.fire.endsAt)act(f.fire.stage==='travel'?'fire-water':'fire-claim');
   return;
  }
  if(f.accepted){
   if(ambushMeeting&&!deliveredThisMeeting&&page<ambushScenes.length-1){page++;renderDialog();}
   else act('deliver');
   return;
  }
  if(page<scenes.length-1){page++;renderDialog();}else act('accept');
 });
 function close(){
  const {f}=read();if(f.accepted&&(deliveredThisMeeting||!f.meat||f.fireActive||fireEnding)){fireEnding=false;dialog.close();}
 }
 $('wolfFarmerLater').addEventListener('click',close);
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 function refresh(){
  try{
   const {j,f}=read();
   section.hidden=!j.wolfDenIntroSeen||!f.unlocked;
   const start=$('huntStart');if(start)start.disabled=!section.hidden&&(!f.accepted||f.meat>0||f.fireActive);
   if(section.hidden){if(dialog.open)dialog.close();return;}
   $('wolfFarmerCount').textContent='Food for Winter: '+f.delivered+'/10 · Wolf Meat: '+f.meat;
   if(f.fireActive)$('wolfFarmerCount').textContent+=' · '+(f.fire.stage==='travel'?'Reach the village: ':'Extinguish fire: ')+timeText(f.fire.endsAt-Date.now());
   $('wolfFarmerVisit').textContent=f.fireActive?'Fire Rescue':f.complete?'Speak to the Farmer':'Visit the Farmer';
   if(dialog.open&&f.fireActive)fireTimer(f);
   if(!hub.hidden&&!dialog.open&&(!f.accepted||f.meat>0)&&!E.normalize(j.wolfDen).pending&&!document.querySelector('dialog[open]'))open();
  }catch(e){console.error('Farmer quest:',e);}
 }
 window.addEventListener('storage',e=>{if(e.key==='yuzuyuGardenJournal')refresh();});
 window.addEventListener('wolfDenHubShown',refresh);
 setInterval(()=>{if(!document.hidden)refresh();},750);
 refresh();
})();
