// Akuma — A Golden Opportunity. A postgame side story, no shop changes.
(() => {
  'use strict';
  const G=YuzuPersonalGarden;
  const KEY='yuzuyuGardenJournal';
  const panel=document.querySelector('.panel');
  const plant=document.getElementById('plant');
  if(!panel||!plant||document.getElementById('akumaStoryDialog'))return;
  const pages=[
    ['Narrator','Hidden among the trees, Akuma watches the new Guardian plant a Sacred Yuzu Seed.'],
    ['Akuma','What a disaster…\n\nThe Overlord is gone, the Calamities have been purified, and my precious source of income has disappeared.'],
    ['Akuma','How am I supposed to afford my retirement now?'],
    ['Narrator','Akuma notices the tiny seedling. A mischievous smile appears on her face.'],
    ['Akuma','Wait a moment… Another Sacred Yuzu Tree?\n\nA new Guardian? A new sanctuary?'],
    ['Akuma','Oh, this changes everything! A new place means new customers. New customers mean new business!'],
    ['Akuma','I must send word to the Underground immediately.\n\nWhy settle for being a humble merchant when I could become a legend among devils?'],
    ['Narrator','Akuma takes out a small parchment, writes a hurried message to the Underground, and seals it with a flicker of crimson flame.'],
    ['Akuma','At this rate, I could live quite comfortably until retirement!\n\nThank you, {playerName}. You really are my favorite mortal.'],
    ['Akuma','They saved the world…\n\nNow I just have to make it profitable.'],
    ['Narrator','Akuma disappears among the trees, laughing softly. Somewhere beneath the village, a new business is about to begin.']
  ];
  const replay=document.createElement('button');
  replay.id='akumaStoryReplay';replay.type='button';replay.textContent='Akuma’s Story';replay.hidden=true;
  const back=panel.querySelector('a[href="garden.html"]');
  if(back)back.before(replay);else panel.appendChild(replay);
  const dialog=document.createElement('dialog');
  dialog.id='akumaStoryDialog';dialog.setAttribute('aria-labelledby','akumaStoryTitle');
  dialog.innerHTML=`
    <div class="akuma-scene">
      <section class="akuma-dialogue">
        <h2 id="akumaStoryTitle">Akuma — A Golden Opportunity</h2>
        <p id="akumaStorySpeaker"></p>
        <p id="akumaStoryText" aria-live="polite"></p>
        <p id="akumaStoryError" role="alert" hidden></p>
        <div class="akuma-controls"><button id="akumaStorySkip" type="button">Skip</button><button id="akumaStoryNext" type="button">Continue</button></div>
      </section>
    </div>`;
  document.body.appendChild(dialog);
  const $=id=>document.getElementById(id);
  const eligible=j=>G.unlocked(j)&&G.normalize(j.personalGarden).planted;
  let page=0,finishing=false;
  function player(){
    try{return (sessionStorage.getItem('yuzuyuPlayerName')||'').trim()||'my favorite Guardian';}
    catch{return 'my favorite Guardian';}
  }
  function refresh(){
    try {const j=G.read();replay.hidden=!eligible(j);}
    catch{replay.hidden=true;}
  }
  function render(){
    const [speaker,text]=pages[page];
    $('akumaStorySpeaker').textContent=speaker;
    $('akumaStoryText').textContent=text.replace(/\{playerName\}/g,()=>player());
    $('akumaStoryNext').textContent=page===pages.length-1?'Return to Garden':'Continue';
    $('akumaStoryError').hidden=true;
  }
  function open(automatic=false){
    try{
      const j=G.read();
      if(!eligible(j)||dialog.open||(automatic&&G.normalize(j.personalGarden).akumaStorySeen))return;
      page=0;finishing=false;render();dialog.showModal();
    }catch(e){console.error('Akuma story:',e);}
  }
  function finish(){
    if(!dialog.open||finishing)return;
    finishing=true;
    try{
      const j=G.read();
      if(!eligible(j)){dialog.close();refresh();return;}
      const s=G.normalize(j.personalGarden);
      if(!s.akumaStorySeen){
        j.personalGarden={...s,akumaStorySeen:true};
        localStorage.setItem(KEY,JSON.stringify(j));
      }
      dialog.close();refresh();replay.focus();
    }catch(e){
      console.error('Akuma story save:',e);
      $('akumaStoryError').textContent='Could not save the story. Please try again.';
      $('akumaStoryError').hidden=false;
    }finally{finishing=false;}
  }
  $('akumaStoryNext').addEventListener('click',()=>{if(page===pages.length-1)finish();else{page++;render();}});
  $('akumaStorySkip').addEventListener('click',finish);
  dialog.addEventListener('cancel',e=>e.preventDefault());
  // personal-garden-ui.js registers the planting handler first; the fresh journal
  // is checked after that handler, so failed planting never opens the scene.
  plant.addEventListener('click',()=>{refresh();open(true);});
  replay.addEventListener('click',()=>open(false));
  window.addEventListener('storage',e=>{if(e.key===KEY)refresh();});
  refresh();
  open(true);
})();
