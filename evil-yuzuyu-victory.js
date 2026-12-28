// The Goddess Reborn — persistent victory story.
(() => {
  'use strict';
  const KEY='yuzuyuGardenJournal', $=id=>document.getElementById(id);
  const dialog=$('bossIntro');
  let page=0, finishing=false;
  const pages=[
    {title:'The Shattered Reflection',speaker:'Narrator',text:'The Blade of the Eternal Dawn strikes through the shadow. The shattered mirrors fall silent as the corrupted goddess begins to dissolve into light.'},
    {title:'The Shattered Reflection',speaker:'Corrupted Yuzuyu',text:'So this is the strength you found... Even with only half your divinity...'},
    {title:'The Goddess Reborn',speaker:'Yuzuyu',text:'Return to me. You were never meant to exist as a prisoner of the darkness.'},
    {title:'The Goddess Reborn',speaker:'Narrator',text:'The stolen divine power returns to Yuzuyu. A radiant golden halo ignites behind her, and the darkness retreats from the sanctuary.'},
    {title:'The Goddess Reborn',speaker:'Yuzuyu',text:'I can feel it... My strength has finally returned.\n\nThank you, {playerName}. I could not have done this without you.'},
    {title:'The Road to the Overlord',speaker:'Yuzuyu',text:'The Overlord will not remain idle. His servants are gathering beyond this sanctuary. An army of restless bones guards the path to their master.'},
    {title:'The Road to the Overlord',speaker:'Yuzuyu',text:'Stay by my side. We shall march through their graveyard and confront the Lich King. Then the Crimson Sovereign... and finally, the Overlord himself.'}
  ];
  function read(){const j=JSON.parse(localStorage.getItem(KEY)||'{}');if(!j||typeof j!=='object'||Array.isArray(j))throw Error('Invalid garden journal');return j;}
  function eligible(j){return YuzuTree.getProgress().level>=4 && j.barrierRestored===true && j.rottenOneHP===0 && j.rottenOneVictorySeen===true && j.dungeon5GateUnlocked===true && j.evilYuzuyuIntroSeen===true && j.evilYuzuyuHP===0 && YuzuExploration.getStatus(5).complete;}
  function playerName(){try{return (sessionStorage.getItem('yuzuyuPlayerName')||'').trim()||'my friend';}catch{return 'my friend';}}
  function render(){
    const p=pages[page];
    $('bossStoryScene').style.backgroundImage="url('assets/dungeon5/victory.webp')";
    $('bossStorySpeaker').textContent=p.speaker;
    $('bossStoryChapter').textContent=p.title;
    $('bossStoryText').textContent=p.text.replace(/\{playerName\}/g,()=>playerName());
    $('divinityVictoryNext').textContent=page===pages.length-1?'Finish':'Continue';
    $('victoryError').hidden=true;
  }
  function finish(){
    if(finishing)return;finishing=true;
    try{
      if(!eligible(read()))throw Error('Victory is not available');
      const j=read();
      if(j.evilYuzuyuVictorySeen!==true){j.evilYuzuyuVictorySeen=true;localStorage.setItem(KEY,JSON.stringify(j));}
      window.location.replace('dungeon5.html');
    }catch(e){console.error('Fallen Divinity victory:',e);$('victoryError').textContent='Could not save your victory. Please try again.';$('victoryError').hidden=false;finishing=false;}
  }
  $('divinityVictoryNext').addEventListener('click',()=>{if(page===pages.length-1)finish();else{page++;render();}});
  $('divinityVictorySkip').addEventListener('click',finish);
  dialog.addEventListener('cancel',e=>e.preventDefault());
  try{
    if(!eligible(read())){$('victoryStatus').textContent='The Fallen Divinity has not yet been defeated.';return;}
    $('victoryStatus').textContent='Yuzuyu has reclaimed her divinity.';
    render();dialog.showModal();
  }catch(e){console.error('Fallen Divinity story:',e);$('victoryStatus').textContent='Could not load the victory story. Return and try again.';}
})();
