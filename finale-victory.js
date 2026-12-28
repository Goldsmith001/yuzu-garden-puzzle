// Final encounters' endings: save once, then advance without further timers.
(() => {
  'use strict';
  const F=YuzuFinale,n=F.fromUrl(),b=F.bosses[n],$=id=>document.getElementById(id);
  if(!b){window.location.replace('garden.html');return;}
  const dialog=$('bossIntro'),pages=YuzuFinaleStories.victory[n];
  let page=0,finishing=false;
  $('finaleVictoryName').textContent=b.name;
  $('finaleVictoryHeading').textContent=n===9?'The Sacred Yuzu Garden — A New Dawn':'Victory — '+b.name;
  $('finaleVictoryBack').href=F.route('dungeon',n);
  function eligible(j){return F.available(j,n)&&j.finaleBosses?.[n]?.introSeen===true&&j.finaleBosses[n].hp===0&&F.explorationComplete(j,n);}
  function player(){try{return(sessionStorage.getItem('yuzuyuPlayerName')||'').trim()||'my friend';}catch{return'my friend';}}
  function render(){
    const p=pages[page];
    $('bossStoryScene').style.backgroundImage="url('"+(p.image||b.artwork)+"')";
    $('bossStorySpeaker').textContent=p.speaker;
    $('bossStoryChapter').textContent=n===9?'A New Dawn':b.title;
    $('bossStoryText').textContent=p.text.replace(/\{playerName\}/g,()=>player());
    $('finaleVictoryNext').textContent=page===pages.length-1?(n===9?'Return to Garden':'Continue the Journey'):'Continue';
    $('victoryError').hidden=true;
  }
  function finish(){
    if(finishing)return;finishing=true;
    try{
      if(!eligible(F.read()))throw Error('Victory is not available.');
      const j=F.read();j.finaleBosses=F.normalize(j.finaleBosses);
      if(!j.finaleBosses[n].victorySeen){j.finaleBosses[n].victorySeen=true;F.save(j);}
      window.location.replace(n===9?'garden.html':F.route('dungeon',n+1));
    }catch(e){console.error('Finale victory:',e);$('victoryError').textContent='Could not save your victory. Please try again.';$('victoryError').hidden=false;finishing=false;}
  }
  $('finaleVictoryNext').addEventListener('click',()=>{if(page===pages.length-1)finish();else{page++;render();}});
  $('finaleVictorySkip').addEventListener('click',finish);
  dialog.addEventListener('cancel',e=>e.preventDefault());
  try{if(!eligible(F.read())){$('victoryStatus').textContent='This enemy has not been defeated yet.';return;}
    $('victoryStatus').textContent='Victory!';render();dialog.showModal();
  }catch(e){console.error(e);$('victoryStatus').textContent='Could not load the victory story.';}
})();
