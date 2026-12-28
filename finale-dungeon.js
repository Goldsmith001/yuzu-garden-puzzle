// Dungeon VI uses one five-minute exploration; VII–IX are direct encounters.
(() => {
  'use strict';
  const F=YuzuFinale,n=F.fromUrl(),b=F.bosses[n],$=id=>document.getElementById(id);
  if(!b){window.location.replace('garden.html');return;}
  const story=$('finaleIntroIntro'),lights=$('explorationLights'),enter=$('enterBattle'),replay=$('finaleReplay'),panel=$('explorationPanel');
  const pages=YuzuFinaleStories.intro[n],buttons=new Map();
  let current=0,autoOpened=false,lastStage='';
  document.querySelector('.dungeon-scene').style.backgroundImage="url('"+b.artwork+"')";
  $('finaleLocationTitle').textContent=b.title;
  $('finaleLocationSubtitle').textContent='Dungeon '+b.roman+' — '+b.name;
  $('finalePanelTitle').textContent=n===6?'Dungeon VI — Final Approach':'Dungeon '+b.roman;
  function say(name,text){$('finaleSpeaker').textContent=name;$('dungeonDialogue').textContent=text;}
  function format(ms){const sec=Math.ceil(Math.max(0,ms)/1000);return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');}
  function player(){try{return(sessionStorage.getItem('yuzuyuPlayerName')||'').trim()||'my friend';}catch{return'my friend';}}
  function renderStory(){
    const p=pages[current];
    $('finaleIntroScene').src=p.image||b.artwork;
    $('finaleIntroChapter').textContent=b.title;
    $('finaleIntroSpeaker').textContent=p.speaker;
    $('finaleIntroText').textContent=p.text.replace(/\{playerName\}/g,()=>player());
    $('finaleIntroNext').textContent=current===pages.length-1?'Finish':'Continue';
    $('finaleIntroError').hidden=true;
  }
  function openStory(){
    const j=F.read();
    if(story.open||!F.available(j,n)||!F.explorationComplete(j,n))return;
    current=0;renderStory();story.showModal();autoOpened=true;
  }
  function finish(){
    try{
      const j=F.read();if(!F.available(j,n)||!F.explorationComplete(j,n))throw Error('The encounter is not available');
      const fresh=F.read();fresh.finaleBosses=F.normalize(fresh.finaleBosses);
      if(!fresh.finaleBosses[n].introSeen){fresh.finaleBosses[n].introSeen=true;F.save(fresh);}
      story.close();lastStage='';refresh();
    }catch(e){console.error('Finale intro:',e);$('finaleIntroError').textContent='Could not save your progress. Please try again.';$('finaleIntroError').hidden=false;}
  }
  const search=YuzuEndgameSearch.mount(n,refresh);
  function refresh(){
    try{
      let j=F.read();
      const allowed=F.available(j,n);
      panel.hidden=!allowed;
      if(!allowed){say('Yuzuyu','We must first defeat the preceding enemy.');return;}
      if(n===6&&!j.dungeon6GateUnlocked){j.dungeon6GateUnlocked=true;F.save(j);}
      const s=n===6?YuzuExploration.getStatus(6):null;
      j=F.read();const progress=j.finaleBosses?.[n]||{},complete=!s||s.complete,seen=progress.introSeen===true,won=F.completed(j,n);
      if(complete&&seen&&progress.hp===0&&!won){window.location.replace(F.route('victory',n));return;}
      const stage=won?'victory':complete?(seen?'ready':'final'):s.active?'active':'explore';
      if(stage!==lastStage){
        if(stage==='victory')say('Yuzuyu',n===9?'The Overlord has fallen. Our garden is safe.':'The enemy has fallen. Let us continue our journey.');
        if(stage==='ready')say('Yuzuyu','We are ready. Together, we will overcome this enemy.');
        if(stage==='final')say('Yuzuyu','Our enemy awaits.');
        if(stage==='active')say('Koharu','I can hear bones rattling in the darkness...');
        if(stage==='explore')say('Yuzuyu','One light will guide us across the graveyard.');
        lastStage=stage;
      }
      $('finaleExplorationTrack').hidden=n!==6;
      $('explorationRemaining').hidden=n!==6;
      if(s){$('explorationFill').style.width=s.percentage+'%';$('explorationFill').parentElement.setAttribute('aria-valuenow',String(Math.floor(s.percentage)));$('explorationRemaining').textContent=complete?'Exploration Complete!':'Exploration remaining: '+format(s.remainingMs);}
      $('lightRemaining').textContent=won?(n===9?'Main story complete.':'Next dungeon available.'):complete?(seen?'Ready for battle.':'Encounter discovered.'):s.active?YuzuItems.lightSources[s.activeLight].name+' · '+format(s.lightRemainingMs)+' remaining':'Select a light source to cross the graveyard.';
      lights.hidden=complete;
      enter.hidden=!complete;
      enter.textContent=won?(n===9?'Return to Garden':'Continue to Dungeon '+F.bosses[n+1].roman):seen?'Enter the Battle':'View the Encounter';
      replay.hidden=!complete||!seen;
      $('finaleVictoryReplay').hidden=!won;
      search.render(won,j,won?(s||YuzuExploration.getStatus(n)):null);
      for(const [type,button] of buttons){const l=YuzuItems.lightSources[type],count=Number.isSafeInteger(j.lights?.[type])?Math.max(0,j.lights[type]):0;button.disabled=complete||s.active||count<1;button.textContent=l.icon+' '+l.name+' · '+l.minutes+' min · ×'+count;}
      if(complete&&!seen&&!autoOpened&&!document.querySelector('dialog[open]'))openStory();
    }catch(e){console.error('Finale dungeon:',e);say('Yuzuyu','Could not load the encounter. Please reload.');}
  }
  for(const [type] of Object.entries(YuzuItems.lightSources)){
    if(n!==6)break;
    const button=document.createElement('button');button.type='button';
    button.addEventListener('click',()=>{try{if(!F.available(F.read(),n))return;const err=YuzuExploration.start(type,6);refresh();if(err)say('Yuzuyu',err);}catch(e){console.error(e);say('Yuzuyu','Could not save exploration progress.');}});
    buttons.set(type,button);lights.appendChild(button);
  }
  function examine(){try{const j=F.read();if(!F.available(j,n))return;if(F.explorationComplete(j,n))openStory();else say('Yuzuyu','Let us cross the graveyard first.');}catch(e){console.error(e);}}
  $('dungeonGate').addEventListener('click',examine);
  replay.addEventListener('click',examine);
  $('finaleVictoryReplay').addEventListener('click',()=>{try{const j=F.read();if(F.available(j,n)&&F.completed(j,n))window.location.href=F.route('victory',n);}catch(e){console.error(e);}});
  enter.addEventListener('click',()=>{try{
    const j=F.read();if(!F.available(j,n)||!F.explorationComplete(j,n))return;
    if(F.completed(j,n))window.location.href=n===9?'garden.html':F.route('dungeon',n+1);
    else if(j.finaleBosses?.[n]?.introSeen===true)window.location.href=F.route('battle',n);
    else openStory();
  }catch(e){console.error(e);say('Yuzuyu','Could not enter the encounter.');}});
  $('finaleIntroNext').addEventListener('click',()=>{if(current===pages.length-1)finish();else{current++;renderStory();}});
  $('finaleIntroSkip').addEventListener('click',finish);
  story.addEventListener('cancel',e=>e.preventDefault());
  $('returnToGarden').addEventListener('click',()=>{window.location.href='garden.html';});
  window.addEventListener('storage',refresh);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
  refresh();setInterval(refresh,1000);
})();
