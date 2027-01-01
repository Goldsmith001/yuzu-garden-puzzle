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
 <div class="farmer-art"><img src="assets/wolf-den/farmer.webp" alt="The farmer at the entrance to the Wolf’s Den"></div>
 <div class="farmer-panel">
 <h2 id="wolfFarmerTitle">Food for Winter</h2>
 <strong id="wolfFarmerSpeaker"></strong>
 <p id="wolfFarmerText"></p>
 <div class="farmer-inventory"><img src="assets/wolf-den/wolf-meat.webp" alt=""><p id="wolfFarmerInventory"></p></div>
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
 let page=0, busy=false, deliveredThisMeeting=false, ambushMeeting=false;
 function isAmbush(j,f){
  const s=E.normalize(j.wolfDen);
  return f.accepted&&f.delivered===1&&f.meat>0&&s.defeated===20&&!s.found&&!s.nextAt;
 }
 function read(){
  const j=YuzuWolfDen.read();
  return {j,f:E.farmerStatus(j.wolfDen)};
 }
 function renderDialog(message=''){
  const {f}=read(),next=$('wolfFarmerNext');
  $('wolfFarmerMessage').textContent=message;
  $('wolfFarmerTitle').textContent=!f.accepted?'Food for Winter':f.complete?'Food for Winter — Complete':'Food for Winter — Delivery '+(deliveredThisMeeting?f.delivered:Math.min(10,f.delivered+1))+' / 10';
  $('wolfFarmerInventory').textContent='Wolf Meat: '+f.meat+' · Delivered: '+f.delivered+' / 10';
  $('wolfFarmerLater').textContent='Return';
  $('wolfFarmerLater').hidden=!f.accepted||(!deliveredThisMeeting&&f.meat>0);
  next.hidden=false;next.disabled=false;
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
  if(ambushMeeting&&E.normalize(j.wolfDen).pending)return;
  page=0;deliveredThisMeeting=false;renderDialog();dialog.showModal();
 }
 function act(action){
  if(busy)return;
  busy=true;
  try{
   const r=E.farmerAction(action);
   if(action==='deliver'&&r.ok)deliveredThisMeeting=true;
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
  if(f.accepted){
   if(ambushMeeting&&!deliveredThisMeeting&&page<ambushScenes.length-1){page++;renderDialog();}
   else act('deliver');
   return;
  }
  if(page<scenes.length-1){page++;renderDialog();}else act('accept');
 });
 function close(){
  const {f}=read();if(f.accepted&&(deliveredThisMeeting||!f.meat))dialog.close();
 }
 $('wolfFarmerLater').addEventListener('click',close);
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 function refresh(){
  try{
   const {j,f}=read();
   section.hidden=!j.wolfDenIntroSeen||!f.unlocked;
   const start=$('huntStart');if(start)start.disabled=!section.hidden&&(!f.accepted||f.meat>0);
   if(section.hidden){if(dialog.open)dialog.close();return;}
   $('wolfFarmerCount').textContent='Food for Winter: '+f.delivered+'/10 · Wolf Meat: '+f.meat;
   $('wolfFarmerVisit').textContent=f.complete?'Speak to the Farmer':'Visit the Farmer';
   if(!hub.hidden&&!dialog.open&&(!f.accepted||f.meat>0)&&!E.normalize(j.wolfDen).pending&&!document.querySelector('dialog[open]'))open();
  }catch(e){console.error('Farmer quest:',e);}
 }
 window.addEventListener('storage',e=>{if(e.key==='yuzuyuGardenJournal')refresh();});
 window.addEventListener('wolfDenHubShown',refresh);
 setInterval(()=>{if(!document.hidden)refresh();},750);
 refresh();
})();
